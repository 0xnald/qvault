// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script, console2} from "forge-std/Script.sol";
import {MLDSA44Verifier} from "../vendor/evm-ml-dsa-verifier/src/MLDSA44Verifier.sol";
import {QVaultFactory} from "qvault/QVaultFactory.sol";

/// @notice Deploys the pinned verifier helper, verifier, and QVault factory.
/// @dev Run without --broadcast first. A signer is only needed for broadcast.
contract DeployQVault is Script {
    error WrongChain();
    error DeploymentFailed();

    function run() external {
        if (block.chainid != 99901) revert WrongChain();

        bytes memory helperRuntime = vm.parseBytes(
            vm.readFile("vendor/evm-ml-dsa-verifier/helpers/f1600_170.hex")
        );
        if (helperRuntime.length > type(uint16).max) revert DeploymentFailed();
        bytes2 size = bytes2(uint16(helperRuntime.length));
        bytes memory init = abi.encodePacked(hex"61", size, hex"600e60003961", size, hex"6000f3", helperRuntime);

        vm.startBroadcast();
        address helper;
        assembly {
            helper := create(0, add(init, 32), mload(init))
        }
        if (helper.code.length != helperRuntime.length) revert DeploymentFailed();
        MLDSA44Verifier verifier = new MLDSA44Verifier(helper);
        QVaultFactory factory = new QVaultFactory(address(verifier));
        vm.stopBroadcast();

        console2.log("Helper:", helper);
        console2.log("Verifier:", address(verifier));
        console2.log("Factory:", address(factory));
    }
}
