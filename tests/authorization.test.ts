import { expect, test } from "vitest";
import { assertAdmin } from "../src/server/authorization";

test("rejects missing identity", () => {
  expect(() => assertAdmin(undefined, "admin-1")).toThrow("Unauthenticated");
});

test("rejects an authenticated user who is not the configured admin", () => {
  expect(() => assertAdmin("reader-1", "admin-1")).toThrow("Forbidden");
});

test("allows the configured admin", () => {
  expect(() => assertAdmin("admin-1", "admin-1")).not.toThrow();
});
