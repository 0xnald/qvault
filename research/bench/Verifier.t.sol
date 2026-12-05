// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;
import {Test, console2} from "forge-std/Test.sol";
import {MLDSA44Verifier} from "../vendor/evm-ml-dsa-verifier/src/MLDSA44Verifier.sol";

/// @notice Isolated gas experiment. No custody and no mainnet calls.
contract VerifierResearchTest is Test {
    MLDSA44Verifier verifier;
    string corpus;
    function deployData(bytes memory data) internal returns (address deployed) {
        bytes memory init = abi.encodePacked(hex"61", uint16(data.length), hex"600e60003961", uint16(data.length), hex"6000f3", data);
        assembly ("memory-safe") { deployed := create(0, add(init, 32), mload(init)) }
        require(deployed != address(0), "data deployment failed");
    }
    function setUp() public {
        corpus = vm.readFile("fixtures/acvp-mldsa44.json");
        bytes memory helper = vm.parseBytes(vm.readFile("vendor/evm-ml-dsa-verifier/helpers/f1600_170.hex"));
        verifier = new MLDSA44Verifier(deployData(helper));
    }
    function checkCase(uint256 i) internal {


            string memory p = string.concat(".cases[", vm.toString(i), "]");
            address blob = deployData(vm.parseJsonBytes(corpus, string.concat(p, ".blob")));
            bytes memory message = vm.parseJsonBytes(corpus, string.concat(p, ".message"));
            bytes memory signature = vm.parseJsonBytes(corpus, string.concat(p, ".signature"));
            bool expected = vm.parseJsonBool(corpus, string.concat(p, ".emptyContextExpected"));
            bool valid = verifier.verify(blob, message, signature);
            uint256 used = vm.lastCallGas().gasTotalUsed;
            assertEq(valid, expected, "ACVP verdict mismatch");
            if (valid) { console2.log("ACVP accepted case index / gas", i, used); }

    }
    function testAcvp0() public { checkCase(0); }
    function testAcvp1() public { checkCase(1); }
    function testAcvp2() public { checkCase(2); }
    function testAcvp3() public { checkCase(3); }
    function testAcvp4() public { checkCase(4); }
    function testAcvp5() public { checkCase(5); }
    function testAcvp6() public { checkCase(6); }
    function testAcvp7() public { checkCase(7); }
    function testAcvp8() public { checkCase(8); }
    function testAcvp9() public { checkCase(9); }
    function testAcvp10() public { checkCase(10); }
    function testAcvp11() public { checkCase(11); }
    function testAcvp12() public { checkCase(12); }
    function testAcvp13() public { checkCase(13); }
    function testAcvp14() public { checkCase(14); }
    function testAcvp15() public { checkCase(15); }
    function testAcvp16() public { checkCase(16); }
    function testAcvp17() public { checkCase(17); }
    function testRejectMissingKeyAndMalformedSignature() public view {
        assertFalse(verifier.verify(address(0), hex"01", hex""));
    }
    function testFuzzRejectWrongSizedKey(address key, bytes calldata message) public view {
        if (key.code.length != 20545) assertFalse(verifier.verify(key, message, new bytes(2420)));
    }
}

