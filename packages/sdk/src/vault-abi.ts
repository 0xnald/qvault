import { parseAbi } from "viem";

export const vaultFactoryAbi = parseAbi([
  "function vaultOf(address wallet) view returns (address)",
  "function verifier() view returns (address)",
  "function createVault(address preparedKey, bytes32 expectedKeyCodeHash) returns (address vault)",
  "event VaultCreated(address indexed wallet, address indexed vault, address indexed preparedKey)",
]);

export const vaultAbi = parseAbi([
  "function depositNative() payable",
  "function depositToken(address token, uint256 amount)",
  "function withdraw(address token, address recipient, uint256 amount, uint256 expectedNonce, uint256 deadline, bytes signature)",
  "function nonce() view returns (uint256)",
  "function preparedKeyCodeHash() view returns (bytes32)",
  "function preparedKey() view returns (address)",
  "event Deposited(address indexed sender, address indexed token, uint256 amount)",
  "event Withdrawn(address indexed token, address indexed recipient, uint256 amount, uint256 nonce)",
]);

export const erc20Abi = parseAbi([
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function balanceOf(address account) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
]);
