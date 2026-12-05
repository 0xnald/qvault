import { describe, it, expect } from "vitest";
import {
  withdrawalDigest,
  assertElysium,
  eventPage,
  explorerLink,
  custodyStatus,
  type Withdrawal,
} from "../packages/sdk/src/index";
const w: Withdrawal = {
  chainId: 99901n,
  vault: "0x1111111111111111111111111111111111111111",
  token: "0x0000000000000000000000000000000000000000",
  recipient: "0x2222222222222222222222222222222222222222",
  amount: 100n,
  nonce: 0n,
  deadline: 1800000000n,
};
describe("proposed withdrawal wire format", () => {
  for (const [field, value] of Object.entries({
    chainId: 999n,
    vault: "0x3333333333333333333333333333333333333333",
    token: "0x3333333333333333333333333333333333333333",
    recipient: "0x3333333333333333333333333333333333333333",
    amount: 101n,
    nonce: 1n,
    deadline: 1800000001n,
  }))
    it(`binds ${field}`, () =>
      expect(withdrawalDigest({ ...w, [field]: value })).not.toBe(
        withdrawalDigest(w),
      ));
  it("rejects invalid fields", () => {
    expect(() => withdrawalDigest({ ...w, amount: 0n })).toThrow();
    expect(() =>
      withdrawalDigest({
        ...w,
        recipient: "0x0000000000000000000000000000000000000000",
      }),
    ).toThrow();
  });
});
it("fails closed for another network and custody", () => {
  expect(() => assertElysium(999)).toThrow();
  expect(() => assertElysium(99901)).not.toThrow();
  expect(custodyStatus.enabled).toBe(false);
});
it("validates explorer identifiers", () => {
  expect(explorerLink("address", w.vault)).toContain("/explorer/address/");
  expect(() => explorerLink("tx", "javascript:alert(1)")).toThrow();
});
it("paginates without skipping boundary blocks", async () => {
  const first = await eventPage(10n, 30n, async (a, b) => [a, b], 10n);
  expect(first).toEqual({ events: [10n, 19n], next: 20n });
  const last = await eventPage(30n, 30n, async (a, b) => [a, b]);
  expect(last.next).toBe(null);
  await expect(eventPage(10n, 1n, async () => [])).rejects.toThrow();
});
