export type RuntimeConfig = Readonly<{ companyId: string; appKey: string; appSecret: string; username: string; password: string }>;

export function getRuntimeConfig(env: Record<string, unknown>): RuntimeConfig {
  const required = ["WBS_COMPANY_ID", "WBS_APP_KEY", "WBS_APP_SECRET", "WBS_USERNAME", "WBS_PASSWORD"] as const;
  for (const name of required) if (typeof env[name] !== "string" || !env[name].trim()) throw new Error(name);
  return { companyId: env.WBS_COMPANY_ID as string, appKey: env.WBS_APP_KEY as string, appSecret: env.WBS_APP_SECRET as string, username: env.WBS_USERNAME as string, password: env.WBS_PASSWORD as string };
}
