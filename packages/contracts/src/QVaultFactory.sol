// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {QVault} from "./QVault.sol";

/// @notice Creates one vault per wallet for the local integration flow.
contract QVaultFactory {
    address public immutable verifier;
    mapping(address => address) public vaultOf;

    error InvalidVerifier();
    error VaultAlreadyExists();

    event VaultCreated(address indexed wallet, address indexed vault, address indexed preparedKey);

    constructor(address verifier_) {
        if (verifier_.code.length == 0) revert InvalidVerifier();
        verifier = verifier_;
    }

    function createVault(address preparedKey, bytes32 expectedKeyCodeHash) external returns (address vault) {
        if (vaultOf[msg.sender] != address(0)) revert VaultAlreadyExists();
        vault = address(new QVault(verifier, preparedKey, expectedKeyCodeHash));
        vaultOf[msg.sender] = vault;
        emit VaultCreated(msg.sender, vault, preparedKey);
    }
}
