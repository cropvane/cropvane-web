/** Test accounts of the end-to-end build (lib/mock-chain.ts). Addresses only: no keys. */

export const MOCK_ACCOUNTS = {
  admin: "GCIPMBP7MQBGNQF24YYE6454XIBY7LJEWM3UGSD2R5LPJNXLIUART5TR",
  farmer: "GBIYCJM4XWPTP4NDUR3V6LVZZYZSQKP37GK36LRSSU7PA3KUMWNSH5FZ",
  provider: "GD3NCUCHO6GRFXSEH5XBQB4LJTERM3LXOIX3YA6GO73XGKLBWUF7JP4R",
  oracle: "GA3MV4BIZ5D4RLZPFKOFU2TPK3Y4C7HVTSIBGXP2BV4RPYADJXMOC576",
} as const;

/** Names shown in the test wallet picker. */
export const MOCK_ACCOUNT_NAMES: Record<string, string> = {
  [MOCK_ACCOUNTS.admin]: "Admin",
  [MOCK_ACCOUNTS.farmer]: "Farmer",
  [MOCK_ACCOUNTS.provider]: "Liquidity provider",
  [MOCK_ACCOUNTS.oracle]: "Oracle",
};
