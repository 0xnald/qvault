// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Test} from "forge-std/Test.sol";
import {MLDSA44Verifier} from "../vendor/evm-ml-dsa-verifier/src/MLDSA44Verifier.sol";
import {QVault} from "qvault/QVault.sol";
import {QVaultFactory} from "qvault/QVaultFactory.sol";

contract LocalToken {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external { balanceOf[to] += amount; }
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }
    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract ReenteringRecipient {
    QVault vault;
    bytes signature;
    uint256 deadline;
    bool public attempted;

    function configure(QVault vault_, bytes memory signature_, uint256 deadline_) external {
        vault = vault_;
        signature = signature_;
        deadline = deadline_;
    }

    receive() external payable {
        attempted = true;
        try vault.withdraw(address(0), address(this), msg.value, 0, deadline, signature) {} catch {}
    }
}

/// @notice Local EVM integration with the real ML-DSA-44 verifier and an ephemeral signing key.
contract QVaultIntegrationTest is Test {
    QVault vault;
    QVaultFactory factory;
    MLDSA44Verifier verifier;
    LocalToken token;
    address recipient = address(0xBEEF);
    uint256 deadline;

    function deployData(bytes memory data) internal returns (address deployed) {
        bytes memory init =
            abi.encodePacked(hex"61", uint16(data.length), hex"600e60003961", uint16(data.length), hex"6000f3", data);
        assembly ("memory-safe") { deployed := create(0, add(init, 32), mload(init)) }
        require(deployed != address(0), "data deployment failed");
    }

    function vector(string memory operation, string memory digest) internal returns (bytes memory) {
        string[] memory cmd = new string[](bytes(digest).length == 0 ? 3 : 4);
        cmd[0] = "node";
        cmd[1] = string.concat(vm.projectRoot(), "/local_vault_vector.mjs");
        cmd[2] = operation;
        if (bytes(digest).length != 0) cmd[3] = digest;
        return vm.ffi(cmd);
    }

    function signature(address asset, address to, uint256 amount, uint256 expectedNonce, uint256 expiry)
        internal returns (bytes memory)
    {
        bytes32 digest = vault.withdrawalDigest(asset, to, amount, expectedNonce, expiry);
        return vector("sign", vm.toString(digest));
    }

    function setUp() public {
        vm.chainId(99901);
        bytes memory helper = vm.parseBytes(vm.readFile("vendor/evm-ml-dsa-verifier/helpers/f1600_170.hex"));
        verifier = new MLDSA44Verifier(deployData(helper));
        address keyBlob = deployData(vector("blob", ""));
        factory = new QVaultFactory(address(verifier));
        vault = QVault(payable(factory.createVault(keyBlob, keyBlob.codehash)));
        token = new LocalToken();
        vm.deal(address(this), 10 ether);
        deadline = block.timestamp + 1 hours;
    }

    function testNativeDepositAndSignedWithdrawal() public {
        vault.depositNative{value: 1 ether}();
        bytes memory sig = signature(address(0), recipient, 0.4 ether, 0, deadline);
        uint256 beforeBalance = recipient.balance;
        vault.withdraw(address(0), recipient, 0.4 ether, 0, deadline, sig);
        assertEq(recipient.balance - beforeBalance, 0.4 ether);
        assertEq(address(vault).balance, 0.6 ether);
        assertEq(vault.nonce(), 1);
    }

    function testTokenDepositAndSignedWithdrawal() public {
        token.mint(address(this), 1000);
        token.approve(address(vault), 1000);
        vault.depositToken(address(token), 1000);
        bytes memory sig = signature(address(token), recipient, 400, 0, deadline);
        vault.withdraw(address(token), recipient, 400, 0, deadline, sig);
        assertEq(token.balanceOf(recipient), 400);
        assertEq(token.balanceOf(address(vault)), 600);
        assertEq(vault.nonce(), 1);
    }

    function testRejectTamperingAndReplay() public {
        vault.depositNative{value: 1 ether}();
        bytes memory sig = signature(address(0), recipient, 0.4 ether, 0, deadline);
        vm.expectRevert(QVault.InvalidSignature.selector);
        vault.withdraw(address(0), address(0xCAFE), 0.4 ether, 0, deadline, sig);
        vm.expectRevert(QVault.InvalidSignature.selector);
        vault.withdraw(address(0), recipient, 0.5 ether, 0, deadline, sig);
        vm.expectRevert(QVault.InvalidSignature.selector);
        vault.withdraw(address(token), recipient, 0.4 ether, 0, deadline, sig);
        assertEq(vault.nonce(), 0);
        vault.withdraw(address(0), recipient, 0.4 ether, 0, deadline, sig);
        vm.expectRevert(QVault.InvalidNonce.selector);
        vault.withdraw(address(0), recipient, 0.4 ether, 0, deadline, sig);
    }

    function testRejectExpiredAndWrongChain() public {
        vault.depositNative{value: 1 ether}();
        bytes memory sig = signature(address(0), recipient, 0.4 ether, 0, deadline);
        vm.warp(deadline + 1);
        vm.expectRevert(QVault.Expired.selector);
        vault.withdraw(address(0), recipient, 0.4 ether, 0, deadline, sig);
        vm.warp(deadline);
        vm.chainId(99801);
        vm.expectRevert(QVault.InvalidSignature.selector);
        vault.withdraw(address(0), recipient, 0.4 ether, 0, deadline, sig);
    }

    function testRejectAnotherVaultAndChangedDeadline() public {
        QVault other = new QVault(address(verifier), vault.preparedKey(), vault.preparedKeyCodeHash());
        other.depositNative{value: 1 ether}();
        bytes memory sig = signature(address(0), recipient, 0.4 ether, 0, deadline);
        vm.expectRevert(QVault.InvalidSignature.selector);
        other.withdraw(address(0), recipient, 0.4 ether, 0, deadline, sig);
        vm.expectRevert(QVault.InvalidSignature.selector);
        vault.withdraw(address(0), recipient, 0.4 ether, 0, deadline + 1, sig);
    }

    function testNativeReentrancyCannotSpendTwice() public {
        ReenteringRecipient receiver = new ReenteringRecipient();
        vault.depositNative{value: 1 ether}();
        bytes memory sig = signature(address(0), address(receiver), 0.4 ether, 0, deadline);
        receiver.configure(vault, sig, deadline);
        vault.withdraw(address(0), address(receiver), 0.4 ether, 0, deadline, sig);
        assertTrue(receiver.attempted());
        assertEq(address(receiver).balance, 0.4 ether);
        assertEq(address(vault).balance, 0.6 ether);
        assertEq(vault.nonce(), 1);
    }

    function testRejectInvalidDeposits() public {
        vm.expectRevert(QVault.InvalidAmount.selector);
        vault.depositNative();
        vm.expectRevert(QVault.InvalidAmount.selector);
        vault.depositToken(address(token), 0);
        vm.expectRevert(QVault.UnsupportedToken.selector);
        vault.depositToken(address(0xBEEF), 100);
    }

    function testFactoryCreatesOneDiscoverableVault() public {
        assertEq(factory.vaultOf(address(this)), address(vault));
        address keyBlob = vault.preparedKey();
        bytes32 keyHash = vault.preparedKeyCodeHash();
        vm.expectRevert(QVaultFactory.VaultAlreadyExists.selector);
        factory.createVault(keyBlob, keyHash);
    }
}
