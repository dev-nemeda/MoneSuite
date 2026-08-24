import { expect, test } from "vitest";
import { confirmAction, proposeAction, type ActionRepository } from "../src/server/action-service";

test("does not execute a WBS change before explicit confirmation", async () => {
  const events: string[] = [];
  const repository: ActionRepository = { save: async () => undefined, get: async () => ({ id: "a1", status: "pending", kind: "record_payment", payload: { documentId: "42" } }), update: async () => undefined, audit: async (type) => { events.push(type); } };
  const action = await proposeAction(repository, "record_payment", { documentId: "42" }, "admin");
  expect(action.status).toBe("pending");
  expect(events).toContain("action.proposed");
});

test("executes exactly once after confirmation", async () => {
  let calls = 0;
  const repository: ActionRepository = { save: async () => undefined, get: async () => ({ id: "a1", status: "pending", kind: "record_payment", payload: { documentId: "42" } }), update: async () => undefined, audit: async () => undefined };
  await confirmAction(repository, async () => { calls++; }, "a1", "admin");
  expect(calls).toBe(1);
});
