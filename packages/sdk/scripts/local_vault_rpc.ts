/** Disposable Anvil run with native and ERC-20 deposits and signed withdrawals. */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createPublicClient, createWalletClient, http, isAddress, keccak256, numberToHex, toHex, type Abi, type Hex } from "viem";
import { createKey, eraseKey, preparePublicKey, sign } from "../../crypto/src/index";
import { elysium, withdrawalDigest } from "../src/index";

const repo = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const rpc = "http://127.0.0.1:8547";
const client = createPublicClient({ chain: elysium, transport: http(rpc, { timeout: 2000 }) });
const anvil = spawn("anvil", ["--chain-id", "99901", "--port", "8547", "--accounts", "2", "--silent"], {
  stdio: "ignore", windowsHide: true,
});
const key = createKey();
type Artifact = { abi: Abi; bytecode: { object: Hex } };
const artifact = (path: string) => JSON.parse(readFileSync(resolve(repo, path), "utf8")) as Artifact;

async function main() {
  for (let i = 0; i < 40; i++) {
    try { if ((await client.getChainId()) === 99901) break; } catch { /* starting */ }
    if (i === 39) throw Error("Local Anvil did not start");
    await new Promise((done) => setTimeout(done, 250));
  }
  const addresses = await createWalletClient({ chain: elysium, transport: http(rpc) }).getAddresses();
  const sender = addresses[0], recipient = addresses[1];
  if (!sender || !recipient) throw Error("Local accounts unavailable");
  const wallet = createWalletClient({ account: sender, chain: elysium, transport: http(rpc) });
  const receipt = async (hash: Hex) => {
    const tx = await client.waitForTransactionReceipt({ hash });
    if (tx.status !== "success") throw Error(`Transaction reverted: ${hash}`);
    return tx;
  };
  const deployData = async (runtime: Hex) => {
    const size = numberToHex((runtime.length - 2) / 2, { size: 2 }).slice(2);
    const init = `0x61${size}600e60003961${size}6000f3${runtime.slice(2)}` as Hex;
    const tx = await receipt(await wallet.sendTransaction({ account: sender, data: init }));
    if (!tx.contractAddress) throw Error("Data deployment failed");
    return tx.contractAddress;
  };
  const deploy = async (contract: Artifact, args: readonly unknown[] = []) => {
    const tx = await receipt(await wallet.deployContract({ account: sender, abi: contract.abi, bytecode: contract.bytecode.object, args }));
    if (!tx.contractAddress) throw Error("Contract deployment failed");
    return tx.contractAddress;
  };
  const helperHex = readFileSync(resolve(repo, "research/vendor/evm-ml-dsa-verifier/helpers/f1600_170.hex"), "utf8").trim();
  const helper = await deployData(`0x${helperHex}`);
  const verifier = await deploy(artifact("research/out/MLDSA44Verifier.sol/MLDSA44Verifier.json"), [helper]);
  const blob = toHex(preparePublicKey(key.publicKey));
  const keyBlob = await deployData(blob);
  const vaultAbi = artifact("packages/contracts/out/QVault.sol/QVault.json");
  const factoryAbi = artifact("packages/contracts/out/QVaultFactory.sol/QVaultFactory.json");
  const factory = await deploy(factoryAbi, [verifier]);
  await receipt(await wallet.writeContract({ account: sender, address: factory, abi: factoryAbi.abi, functionName: "createVault", args: [keyBlob, keccak256(blob)] }));
  const vaultResult = await client.readContract({ address: factory, abi: factoryAbi.abi, functionName: "vaultOf", args: [sender] });
  if (typeof vaultResult !== "string" || !isAddress(vaultResult)) throw Error("Factory vault lookup failed");
  const vault = vaultResult;
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
  const signed = (token: `0x${string}`, amount: bigint, nonce: bigint) => {
    const digest = withdrawalDigest({ chainId: 99901n, vault, token, recipient, amount, nonce, deadline });
    return toHex(sign(Buffer.from(digest.slice(2), "hex"), key));
  };
  const zero = "0x0000000000000000000000000000000000000000";

  const nativeDeposit = await receipt(await wallet.writeContract({ account: sender, address: vault, abi: vaultAbi.abi, functionName: "depositNative", value: 10n ** 18n }));
  const before = await client.getBalance({ address: recipient });
  const nativeWithdraw = await receipt(await wallet.writeContract({ account: sender, address: vault, abi: vaultAbi.abi, functionName: "withdraw", args: [zero, recipient, 4n * 10n ** 17n, 0n, deadline, signed(zero, 4n * 10n ** 17n, 0n)] }));
  if ((await client.getBalance({ address: recipient })) - before !== 4n * 10n ** 17n) throw Error("Native balance mismatch");

  const tokenAbi = artifact("research/out/QVaultIntegration.t.sol/LocalToken.json");
  const token = await deploy(tokenAbi);
  await receipt(await wallet.writeContract({ account: sender, address: token, abi: tokenAbi.abi, functionName: "mint", args: [sender, 1000n] }));
  await receipt(await wallet.writeContract({ account: sender, address: token, abi: tokenAbi.abi, functionName: "approve", args: [vault, 1000n] }));
  const tokenDeposit = await receipt(await wallet.writeContract({ account: sender, address: vault, abi: vaultAbi.abi, functionName: "depositToken", args: [token, 1000n] }));
  const tokenWithdraw = await receipt(await wallet.writeContract({ account: sender, address: vault, abi: vaultAbi.abi, functionName: "withdraw", args: [token, recipient, 400n, 1n, deadline, signed(token, 400n, 1n)] }));
  const balance = await client.readContract({ address: token, abi: tokenAbi.abi, functionName: "balanceOf", args: [recipient] });
  if (balance !== 400n) throw Error("Token balance mismatch");

  console.log("Local chain 99901 vault transactions passed:");
  console.log(`  Factory: ${factory}`);
  console.log(`  Vault: ${vault}`);
  console.log(`  Native deposit: ${nativeDeposit.transactionHash}`);
  console.log(`  Native withdrawal: ${nativeWithdraw.transactionHash}`);
  console.log(`  Token deposit: ${tokenDeposit.transactionHash}`);
  console.log(`  Token withdrawal: ${tokenWithdraw.transactionHash}`);
  console.log("  Recipient received 0.4 local native units and 400 local test tokens.");
}

try { await main(); } finally { eraseKey(key); anvil.kill(); }
