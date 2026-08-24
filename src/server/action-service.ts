export type PendingAction = Readonly<{ id: string; status: "pending" | "executing" | "succeeded" | "failed"; kind: string; payload: Record<string, unknown> }>;
export interface ActionRepository { save(action: PendingAction): Promise<void>; get(id: string): Promise<PendingAction | undefined>; update(id: string, status: PendingAction["status"]): Promise<void>; audit(eventType: string, actionId: string, actorId: string): Promise<void>; }

export async function proposeAction(repository: ActionRepository, kind: string, payload: Record<string, unknown>, actorId: string): Promise<PendingAction> {
  const action = { id: crypto.randomUUID(), status: "pending" as const, kind, payload };
  await repository.save(action);
  await repository.audit("action.proposed", action.id, actorId);
  return action;
}

export async function confirmAction(repository: ActionRepository, execute: () => Promise<void>, id: string, actorId: string) {
  const action = await repository.get(id);
  if (!action || action.status !== "pending") throw new Error("Action cannot be confirmed");
  await repository.update(id, "executing");
  await repository.audit("action.confirmed", id, actorId);
  try { await execute(); await repository.update(id, "succeeded"); await repository.audit("action.succeeded", id, actorId); }
  catch (error) { await repository.update(id, "failed"); await repository.audit("action.failed", id, actorId); throw error; }
}
