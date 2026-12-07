// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IMLDSA44Verifier {
    function verify(address preparedKey, bytes calldata message, bytes calldata signature) external view returns (bool);
}

/// @notice Local integration prototype for native HYPE and exact-transfer ERC-20 assets.
/// @dev The supplied prepared key must be independently validated before any public deployment.
contract QVault {
    bytes32 public constant WITHDRAWAL_DOMAIN = keccak256("QVAULT_WITHDRAWAL_V1");

    address public immutable verifier;
    address public immutable preparedKey;
    bytes32 public immutable preparedKeyCodeHash;
    uint256 public nonce;
    uint256 private locked;

    error InvalidConfiguration();
    error InvalidAmount();
    error InvalidRecipient();
    error InvalidNonce();
    error Expired();
    error InvalidSignature();
    error KeyChanged();
    error Reentrant();
    error TransferFailed();
    error UnsupportedToken();

    event Deposited(address indexed sender, address indexed token, uint256 amount);
    event Withdrawn(address indexed token, address indexed recipient, uint256 amount, uint256 nonce);

    constructor(address verifier_, address preparedKey_, bytes32 expectedKeyCodeHash) {
        if (verifier_.code.length == 0 || preparedKey_.code.length != 20545 || expectedKeyCodeHash == bytes32(0)) {
            revert InvalidConfiguration();
        }
        if (preparedKey_.codehash != expectedKeyCodeHash) revert InvalidConfiguration();
        verifier = verifier_;
        preparedKey = preparedKey_;
        preparedKeyCodeHash = expectedKeyCodeHash;
    }

    modifier nonReentrant() {
        if (locked != 0) revert Reentrant();
        locked = 1;
        _;
        locked = 0;
    }

    receive() external payable {
        if (msg.value == 0) revert InvalidAmount();
        emit Deposited(msg.sender, address(0), msg.value);
    }

    function depositNative() external payable {
        if (msg.value == 0) revert InvalidAmount();
        emit Deposited(msg.sender, address(0), msg.value);
    }

    function depositToken(address token, uint256 amount) external nonReentrant {
        if (token.code.length == 0) revert UnsupportedToken();
        if (amount == 0) revert InvalidAmount();
        uint256 beforeBalance = tokenBalance(token);
        _callToken(token, abi.encodeWithSelector(0x23b872dd, msg.sender, address(this), amount));
        if (tokenBalance(token) - beforeBalance != amount) revert UnsupportedToken();
        emit Deposited(msg.sender, token, amount);
    }

    function withdrawalDigest(
        address token,
        address recipient,
        uint256 amount,
        uint256 expectedNonce,
        uint256 deadline
    ) public view returns (bytes32) {
        return keccak256(
            abi.encode(
                WITHDRAWAL_DOMAIN,
                block.chainid,
                address(this),
                token,
                recipient,
                amount,
                expectedNonce,
                deadline
            )
        );
    }

    function withdraw(
        address token,
        address recipient,
        uint256 amount,
        uint256 expectedNonce,
        uint256 deadline,
        bytes calldata signature
    ) external nonReentrant {
        if (amount == 0) revert InvalidAmount();
        if (recipient == address(0)) revert InvalidRecipient();
        if (expectedNonce != nonce) revert InvalidNonce();
        if (block.timestamp > deadline) revert Expired();
        if (preparedKey.codehash != preparedKeyCodeHash) revert KeyChanged();

        bytes32 digest = withdrawalDigest(token, recipient, amount, expectedNonce, deadline);
        if (!IMLDSA44Verifier(verifier).verify(preparedKey, abi.encodePacked(digest), signature)) {
            revert InvalidSignature();
        }
        nonce = expectedNonce + 1;

        if (token == address(0)) {
            (bool sent,) = recipient.call{value: amount}("");
            if (!sent) revert TransferFailed();
        } else {
            if (token.code.length == 0) revert UnsupportedToken();
            _callToken(token, abi.encodeWithSelector(0xa9059cbb, recipient, amount));
        }
        emit Withdrawn(token, recipient, amount, expectedNonce);
    }

    function tokenBalance(address token) public view returns (uint256 balance) {
        (bool ok, bytes memory data) = token.staticcall(abi.encodeWithSelector(0x70a08231, address(this)));
        if (!ok || data.length != 32) revert UnsupportedToken();
        balance = abi.decode(data, (uint256));
    }

    function _callToken(address token, bytes memory payload) private {
        (bool ok, bytes memory data) = token.call(payload);
        if (!ok || (data.length != 0 && (data.length != 32 || !abi.decode(data, (bool))))) {
            revert TransferFailed();
        }
    }
}
