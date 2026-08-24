export type TenantRole = "admin" | "write" | "read";
export type TenantMembership = Readonly<{ userId: string; tenantId: string; role: TenantRole; enabled: boolean }>;

export function assertTenantMember(userId: string | undefined, memberships: ReadonlyArray<TenantMembership>, tenantId: string) {
  if (!userId) throw new Error("Unauthenticated");
  const membership = memberships.find((entry) => entry.userId === userId && entry.tenantId === tenantId && entry.enabled);
  if (!membership) throw new Error("Forbidden");
  return membership;
}

export function assertTenantAdmin(userId: string | undefined, memberships: ReadonlyArray<TenantMembership>, tenantId: string) {
  const membership = assertTenantMember(userId, memberships, tenantId);
  if (membership.role !== "admin") throw new Error("Forbidden");
  return membership;
}
