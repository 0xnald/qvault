/** ML-DSA-44 public-key expansion, ported from Fireblocks' MIT-licensed prepare.py. */
import { shake128, shake256 } from "@noble/hashes/sha3.js";

const Q = 8380417;
const N = 256;
const D = 13;
const ZETA = 1753;

function power(base: number, exponent: number) {
  let value = 1;
  while (exponent > 0) {
    if (exponent & 1) value = (value * base) % Q;
    base = (base * base) % Q;
    exponent >>= 1;
  }
  return value;
}
function bitReverse8(value: number) {
  let reversed = 0;
  for (let i = 0; i < 8; i++) {
    reversed = (reversed << 1) | (value & 1);
    value >>= 1;
  }
  return reversed;
}
const zetas = Array.from({ length: N }, (_, i) => power(ZETA, bitReverse8(i)));

function ntt(coefficients: number[]) {
  const result = coefficients.slice();
  let m = 0;
  for (let length = 128; length >= 1; length >>= 1) {
    for (let start = 0; start < N; start += length * 2) {
      const zeta = zetas[++m];
      for (let j = start; j < start + length; j++) {
        const t = (zeta * result[j + length]) % Q;
        result[j + length] = (result[j] - t + Q) % Q;
        result[j] = (result[j] + t) % Q;
      }
    }
  }
  return result;
}

function samplePolynomial(seed: Uint8Array) {
  let want = N * 3 + 96;
  for (;;) {
    const output = shake128(seed, { dkLen: want });
    const result: number[] = [];
    for (let i = 0; i + 3 <= output.length && result.length < N; i += 3) {
      const value = output[i] | (output[i + 1] << 8) | ((output[i + 2] & 0x7f) << 16);
      if (value < Q) result.push(value);
    }
    if (result.length === N) return result;
    want *= 2;
  }
}

function compact32(coefficients: number[]) {
  const output = new Uint8Array(1024);
  for (let word = 0; word < 32; word++) {
    let packed = 0n;
    for (let slot = 0; slot < 8; slot++)
      packed |= BigInt(coefficients[word * 8 + slot]) << BigInt(slot * 32);
    for (let byte = 31; byte >= 0; byte--) {
      output[word * 32 + byte] = Number(packed & 255n);
      packed >>= 8n;
    }
  }
  return output;
}

/** Prepared bytecode for the pinned MLDSA44Verifier; contains public data only. */
export function preparePublicKey(publicKey: Uint8Array) {
  if (publicKey.length !== 1312) throw Error("Expected a 1312-byte ML-DSA-44 public key.");
  const rho = publicKey.slice(0, 32);
  const t1: number[][] = [];
  for (let row = 0; row < 4; row++) {
    const chunk = publicKey.subarray(32 + row * 320, 32 + (row + 1) * 320);
    const coefficients: number[] = [];
    for (let i = 0; i < N; i++) {
      const bit = i * 10;
      const byte = bit >> 3;
      const window = chunk[byte] | ((chunk[byte + 1] ?? 0) << 8) | ((chunk[byte + 2] ?? 0) << 16);
      coefficients.push((window >>> (bit & 7)) & 0x3ff);
    }
    t1.push(coefficients);
  }
  const output = new Uint8Array(20545);
  output.set(shake256(publicKey, { dkLen: 64 }), 1);
  let offset = 65;
  for (const row of t1) {
    output.set(compact32(ntt(row.map((value) => (value << D) % Q))), offset);
    offset += 1024;
  }
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const seed = new Uint8Array(34);
      seed.set(rho);
      seed[32] = j;
      seed[33] = i;
      output.set(compact32(samplePolynomial(seed)), offset);
      offset += 1024;
    }
  }
  if (offset !== output.length) throw Error("Prepared key size mismatch.");
  return output;
}
