import { type NetworkConfig, readNetworkConfig } from "./stellar";

/** Everything the app reads from its environment (docs/SCREENS.md, "Configuration"). */
export interface AppConfig extends NetworkConfig {
  policyId: string;
  poolId: string;
  indexId: string;
  usdcId: string;
  /** Oracle adapter base URLs, without a trailing slash. */
  oracleUrls: string[];
  /** The end-to-end test build: in-memory contracts and test wallets. */
  mock: boolean;
}

const CONTRACT_ID = /^C[A-Z2-7]{55}$/;

type PublicEnv = Record<string, string | undefined>;

export function readAppConfig(env: PublicEnv): AppConfig {
  const contract = (name: string) => {
    const value = env[name] ?? "";
    if (!CONTRACT_ID.test(value)) throw new Error(`${name} must be a contract id (C...), got "${value}"`);
    return value;
  };
  const oracleUrls = (env.NEXT_PUBLIC_ORACLE_URLS ?? "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  for (const url of oracleUrls) {
    let protocol: string;
    try {
      protocol = new URL(url).protocol;
    } catch {
      throw new Error(`NEXT_PUBLIC_ORACLE_URLS has an entry that is not a URL: "${url}"`);
    }
    if (protocol !== "https:" && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url)) {
      throw new Error(`NEXT_PUBLIC_ORACLE_URLS entries must use https (or http on localhost): "${url}"`);
    }
  }
  return {
    ...readNetworkConfig(env),
    policyId: contract("NEXT_PUBLIC_POLICY_ID"),
    poolId: contract("NEXT_PUBLIC_POOL_ID"),
    indexId: contract("NEXT_PUBLIC_INDEX_ID"),
    usdcId: contract("NEXT_PUBLIC_USDC_ID"),
    oracleUrls,
    mock: env.NEXT_PUBLIC_CROPVANE_MOCK === "1",
  };
}

let cached: AppConfig | undefined;

/** The app's configuration. Next.js inlines NEXT_PUBLIC_ values only when named literally. */
export function appConfig(): AppConfig {
  cached ??= readAppConfig({
    NEXT_PUBLIC_STELLAR_NETWORK: process.env.NEXT_PUBLIC_STELLAR_NETWORK,
    NEXT_PUBLIC_STELLAR_RPC_URL: process.env.NEXT_PUBLIC_STELLAR_RPC_URL,
    NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE: process.env.NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE,
    NEXT_PUBLIC_POLICY_ID: process.env.NEXT_PUBLIC_POLICY_ID,
    NEXT_PUBLIC_POOL_ID: process.env.NEXT_PUBLIC_POOL_ID,
    NEXT_PUBLIC_INDEX_ID: process.env.NEXT_PUBLIC_INDEX_ID,
    NEXT_PUBLIC_USDC_ID: process.env.NEXT_PUBLIC_USDC_ID,
    NEXT_PUBLIC_ORACLE_URLS: process.env.NEXT_PUBLIC_ORACLE_URLS,
    NEXT_PUBLIC_CROPVANE_MOCK: process.env.NEXT_PUBLIC_CROPVANE_MOCK,
  });
  return cached;
}
