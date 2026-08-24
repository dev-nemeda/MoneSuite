import type { RuntimeConfig } from "./env";

const baseUrl = "https://api.worldsoft-wbs.com";
type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class WbsApiError extends Error {}

function describeResponseShape(response: Record<string, unknown>) {
  return Object.entries(response).map(([key, value]) => value && typeof value === "object" && !Array.isArray(value) ? `${key}[${Object.keys(value as Record<string, unknown>).sort().join(",")}]` : key).sort().join(",") || "none";
}

export function readWbsToken(response: Record<string, unknown>, name: "app_token" | "token") {
  if (typeof response.error_msg === "string" && response.error_msg.trim()) throw new WbsApiError(`WBS API: ${response.error_msg}`);
  if (typeof response[name] === "string") return response[name];
  if (name === "app_token" && typeof response.token === "string") return response.token;
  const data = response.data;
  if (data && typeof data === "object" && typeof (data as Record<string, unknown>)[name] === "string") return (data as Record<string, string>)[name];
  const result = response.result;
  if (result && typeof result === "object" && typeof (result as Record<string, unknown>)[name] === "string") return (result as Record<string, string>)[name];
  throw new WbsApiError(`WBS ${name === "app_token" ? "app " : "user "}token missing; response fields: ${describeResponseShape(response)}`);
}

export class WbsClient {
  constructor(private readonly config: RuntimeConfig, private readonly fetcher: Fetcher = fetch) {}

  private async request(path: string, params: Record<string, string>) {
    const response = await this.fetcher(`${baseUrl}${path}?${new URLSearchParams(params)}`);
    if (!response.ok) throw new WbsApiError(`WBS request failed (${response.status})`);
    const data: unknown = await response.json();
    if (!data || typeof data !== "object") throw new WbsApiError("WBS returned invalid JSON");
    return data as Record<string, unknown>;
  }

  private async tokens() {
    const app = await this.request("/app/auth", { company_id: this.config.companyId, key: this.config.appKey, secret: this.config.appSecret });
    const appToken = readWbsToken(app, "app_token");
    const login = await this.request("/login/login", { username: this.config.username, password: this.config.password, app_token: appToken });
    return { appToken, token: readWbsToken(login, "token") };
  }

  async listBillingDocuments() {
    const { appToken, token } = await this.tokens();
    return this.request("/BillingDocs/search", { app_token: appToken, token, type: "all", noDataTable: "1" });
  }
}
