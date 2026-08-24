export function assertDeveloper(userId: string | undefined, developerUserId: string | undefined) {
  if (!userId) throw new Error("Unauthenticated");
  if (!developerUserId || userId !== developerUserId) throw new Error("Forbidden");
}
