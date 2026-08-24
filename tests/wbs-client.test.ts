import { expect, test } from "vitest";
import { WbsClient } from "../src/server/wbs-client";
import { readWbsToken } from "../src/server/wbs-client";

test("reads a WBS token nested in the API data envelope", () => {
  expect(readWbsToken({ data: { app_token: "token-value" } }, "app_token")).toBe("token-value");
});

test("accepts the WBS app token returned under the generic token field", () => {
  expect(readWbsToken({ token: "app-token-value" }, "app_token")).toBe("app-token-value");
});

test("surfaces a WBS API error message without reading a token", () => {
  expect(() => readWbsToken({ error: true, error_msg: "Invalid application" }, "app_token")).toThrow("Invalid application");
});

test("surfaces WBS error_msg even when WBS marks error as false", () => {
  expect(() => readWbsToken({ error: false, error_msg: "Application key rejected" }, "app_token")).toThrow("Application key rejected");
});

test("authenticates before retrieving real billing documents", async () => {
  const urls: string[] = [];
  const client = new WbsClient({ companyId: "1", appKey: "key", appSecret: "secret", username: "admin", password: "password" }, async (input) => {
    urls.push(String(input));
    return new Response(JSON.stringify(urls.length === 1 ? { app_token: "app" } : urls.length === 2 ? { token: "user" } : { data: [] }), { status: 200 });
  });
  await client.listBillingDocuments();
  expect(urls).toHaveLength(3);
  expect(urls[0]).toContain("/app/auth?");
  expect(urls[1]).toContain("/login/login?");
  expect(urls[2]).toContain("/BillingDocs/search?");
});
