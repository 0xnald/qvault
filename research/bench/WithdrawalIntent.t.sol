// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;
import {Test} from "forge-std/Test.sol";
import {MLDSA44Verifier} from "../vendor/evm-ml-dsa-verifier/src/MLDSA44Verifier.sol";

/// @notice Local verifier research only. No vault, token, or custody path.
contract WithdrawalIntentResearchTest is Test {
    MLDSA44Verifier verifier;
    address keyBlob;
    bytes signature;
    bytes message;
    string fixture;

    function deployData(bytes memory data) internal returns (address deployed) {
        bytes memory init =
            abi.encodePacked(hex"61", uint16(data.length), hex"600e60003961", uint16(data.length), hex"6000f3", data);
        assembly ("memory-safe") { deployed := create(0, add(init, 32), mload(init)) }
        require(deployed != address(0), "data deployment failed");
    }

    function setUp() public {
        fixture = vm.readFile("fixtures/local-withdrawal.json");
        bytes memory helper = vm.parseBytes(vm.readFile("vendor/evm-ml-dsa-verifier/helpers/f1600_170.hex"));
        verifier = new MLDSA44Verifier(deployData(helper));
        keyBlob = deployData(vm.parseJsonBytes(fixture, ".blob"));
        signature = vm.parseJsonBytes(fixture, ".signature");
        message = vm.parseJsonBytes(fixture, ".message");
    }

    function testAcceptSignedWithdrawalDigest() public view {
        assertTrue(verifier.verify(keyBlob, message, signature));
    }

    function testRejectChangedWithdrawalFields() public view {
        for (uint256 i = 0; i < 7; i++) {
            bytes memory changed = vm.parseJsonBytes(fixture, string.concat(".alteredMessages[", vm.toString(i), "]"));
            assertFalse(verifier.verify(keyBlob, changed, signature));
        }
    }
}
