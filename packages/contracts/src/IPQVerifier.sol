// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @notice Proposed boundary ONLY. No production verifier is selected.
/// @dev Implementations must verify actual standardized PQ signatures onchain,
/// reject malformed inputs, and bind the signature to exactly this digest/key.
interface IPQVerifier {
    function verify(bytes calldata publicKey, bytes32 digest, bytes calldata signature)
        external view returns (bool);
}
