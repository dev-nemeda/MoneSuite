import { expect, test } from "vitest";
import { requireSiteIdentity } from "../src/server/identity";

test("returns the site-scoped identity for a signed-in private-site user", () => {
  expect(requireSiteIdentity("site-user-123")).toBe("site-user-123");
});

test("rejects an identity check without a signed-in user", () => {
  expect(() => requireSiteIdentity(undefined)).toThrow("Unauthenticated");
});
