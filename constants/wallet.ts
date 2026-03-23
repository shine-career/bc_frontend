/**
 * 钱包相关常量
 */

// 提现限制和手续费配置
export const WITHDRAWAL_LIMITS = {
  USDT: { min: 1, max: 10000, fee: 1 },
  BTC: { min: 0.001, max: 10, fee: 0.0005 },
  ETH: { min: 0.01, max: 100, fee: 0.005 },
  TRX: { min: 1, max: 10000, fee: 1 },
  SOL: { min: 0.01, max: 100, fee: 0.005 },
  USDC: { min: 1, max: 10000, fee: 1 },
  BNB: { min: 0.01, max: 100, fee: 0.005 },
} as const;

// 网络到区块链名称映射
export const NETWORK_TO_BLOCKCHAIN = {
  ton: "TON",
  btc: "Bitcoin",
  trc: "Tron",
  erc: "Ethereum",
  bsc: "BNB",
  sol: "Solana",
} as const;

// 网络到链 API 名称映射
export const NETWORK_TO_CHAIN_API = {
  ton: "TON",
  btc: "BTC",
  trc: "TRON",
  erc: "ETH",
  bsc: "BSC",
  sol: "SOL",
} as const;
