export function requireSiteIdentity(userId: string | undefined) {
  if (!userId) throw new Error("Unauthenticated");
  return userId;
}
