import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ml_dsa44 } from "../packages/crypto/node_modules/@noble/post-quantum/ml-dsa.js";
import { ml_dsa65 } from "../packages/crypto/node_modules/@noble/post-quantum/ml-dsa.js";
import { slh_dsa_sha2_128s } from "../packages/crypto/node_modules/@noble/post-quantum/slh-dsa.js";
const corpus = JSON.parse(
  readFileSync(
    new URL("../research/fixtures/acvp-mldsa44.json", import.meta.url),
    "utf8",
  ),
) as {
  cases: {
    source: string;
    tcId: number;
    pk: string;
    message: string;
    signature: string;
    context: string;
    expected: boolean;
  }[];
};
const bytes = (value: string) =>
  new Uint8Array(Buffer.from(value.slice(2), "hex"));
for (const c of corpus.cases)
  it(`official ACVP ML-DSA-44 ${c.source} case ${c.tcId}`, () => {
    expect(
      ml_dsa44.verify(bytes(c.signature), bytes(c.message), bytes(c.pk), {
        context: bytes(c.context),
      }),
    ).toBe(c.expected);
  });

for (const [file, scheme] of [['ml-dsa-official', ml_dsa65], ['slh-dsa-official',slh_dsa_sha2_128s]] as const) {
  const official=JSON.parse(readFileSync(new URL(`../research/fixtures/${file}.json`,import.meta.url),'utf8')) as {algorithm:string;cases:{tcId:number;pk:string;message:string;signature:string;context:string;testPassed:boolean}[]};
  for(const c of official.cases) it(`NIST ${official.algorithm} case ${c.tcId}`,()=>{
    const decode=(value:string)=>new Uint8Array(Buffer.from(value,'hex'));
    expect(scheme.verify(decode(c.signature),decode(c.message),decode(c.pk),{context:decode(c.context)})).toBe(c.testPassed);
  });
}
