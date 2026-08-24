import { expect, test } from "vitest";
import { assertDeveloper } from "../src/server/developer-policy";

test("accepts the configured developer identity", () => {
  expect(() => assertDeveloper("dev-1", "dev-1")).not.toThrow();
});

test("rejects a non-developer identity", () => {
  expect(() => assertDeveloper("user-1", "dev-1")).toThrow("Forbidden");
});
