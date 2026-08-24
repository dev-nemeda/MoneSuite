import type { RuntimeConfig } from "./env";

const baseUrl = "https://api.worldsoft-wbs.com";
type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class WbsApiError extends Error {}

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
    if (typeof app.app_token !== "string") throw new WbsApiError("WBS app token missing");
    const login = await this.request("/login/login", { username: this.config.username, password: this.config.password, app_token: app.app_token });
    if (typeof login.token !== "string") throw new WbsApiError("WBS user token missing");
    return { appToken: app.app_token, token: login.token };
  }

  async listBillingDocuments() {
    const { appToken, token } = await this.tokens();
    return this.request("/BillingDocs/search", { app_token: appToken, token, type: "all" });
  }
}
