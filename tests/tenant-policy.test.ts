import { expect, test } from "vitest";
import { assertTenantAdmin, assertTenantMember } from "../src/server/tenant-policy";

const members = [{ userId: "u1", tenantId: "t1", role: "admin", enabled: true }] as const;

test("accepts an enabled member of the requested tenant", () => {
  expect(assertTenantMember("u1", members, "t1")).toEqual(members[0]);
});

test("rejects a disabled tenant member", () => {
  expect(() => assertTenantAdmin("u1", [{ ...members[0], enabled: false }], "t1")).toThrow("Forbidden");
});
