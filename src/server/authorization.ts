export function assertAdmin(userId: string | undefined, adminUserId: string | undefined) {
  if (!userId) throw new Error("Unauthenticated");
  if (!adminUserId || userId !== adminUserId) throw new Error("Forbidden");
}
