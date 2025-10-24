import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";


const region = process.env.AWS_REGION;
const dynamoDB = new DynamoDBClient({ region });
const ssm = new SSMClient({ region });
const tableName = process.env.DDB_TABLE;

// ===============================
// STOCK SYMBOLS (Finnhub)
// ===============================
const STOCK_SYMBOLS = [
"C", "GS", "V", "MA", "ADBE", "ORCL", "INTC", "AMD", "AVGO", "CRM",
"PYPL", "TSM", "QCOM", "TXN", "IBM", "CSCO", "GE", "BA", "CAT", "XOM",
"CVX", "COP", "SLB", "PFE", "MRK", "JNJ", "LLY", "ABBV", "AMGN", "GILD",
"NKE", "MCD", "SBUX", "BKNG", "DIS", "CMCSA", "ROKU", "ZM", "UBER", "SPOT"
];

// ===============================
// CRYPTO SYMBOLS (CoinGecko)
// ===============================
const CRYPTO_ASSETS = [
"bitcoin", "ethereum", "binancecoin", "ripple", "cardano", "solana",
"dogecoin", "polkadot", "tron", "litecoin", "chainlink", "stellar",
"cosmos", "avalanche-2", "uniswap", "algorand", "vechain", "filecoin",
"monero", "aave", "the-graph", "hedera-hashgraph", "ethereum-classic",
"zcash", "dash", "tezos", "theta-token", "eos", "axie-infinity",
"bitcoin-cash", "shiba-inu", "polygon", "aptos", "optimism", "arbitrum",
"render-token", "sui", "immutable-x", "near", "injective"
];

// ===============================
// HANDLER
// ===============================
export const handler = async () => {
try {
// 🔹 Fetch API keys securely from SSM
const [finnhubParam, coingeckoParam] = await Promise.all([
ssm.send(new GetParameterCommand({
Name: process.env.STOCK_API_KEY_PATH,
WithDecryption: true,
})),
ssm.send(new GetParameterCommand({
Name: process.env.COIN_GECKO_API_KEY_PATH,
WithDecryption: true,
})),
]);

const finnhubKey = finnhubParam.Parameter.Value;
const coingeckoKey = coingeckoParam.Parameter.Value;


// 1️ Fetch STOCK DATA from Finnhub

for (const symbol of STOCK_SYMBOLS) {
const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${finnhubKey}`;
const response = await fetch(url);
const data = await response.json();

if (data && data.c !== undefined) {
const timestamp = new Date().toISOString();

const item = {
symbol: { S: symbol },
timestamp: { S: timestamp },
open: { S: data.o?.toString() || "N/A" },
high: { S: data.h?.toString() || "N/A" },
low: { S: data.l?.toString() || "N/A" },
price: { S: data.c?.toString() || "N/A" },
previous_close: { S: data.pc?.toString() || "N/A" },
change: { S: data.d?.toString() || "N/A" },
change_percent: { S: data.dp?.toString() || "N/A" },
};

await dynamoDB.send(new PutItemCommand({
TableName: tableName,
Item: item,
}));

console.log(`✅ [Finnhub] ${symbol} — $${data.c} stored`);
} else {
console.warn(`⚠️ [Finnhub] No valid data for ${symbol}`);
}
}

// ===============================
// 2️⃣ Fetch CRYPTO DATA from CoinGecko
// ===============================
for (const asset of CRYPTO_ASSETS) {
const url = `https://api.coingecko.com/api/v3/simple/price?ids=${asset}&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true&x_cg_demo_api_key=${coingeckoKey}`;
const response = await fetch(url);
const data = await response.json();

if (!data[asset]) {
console.warn(`⚠️ [CoinGecko] No data for ${asset}`);
continue;
}

const info = data[asset];
const timestamp = new Date().toISOString();

const item = {
symbol: { S: asset.toUpperCase() },
timestamp: { S: timestamp },
price: { S: info.usd?.toString() || "N/A" },
market_cap: { S: info.usd_market_cap?.toString() || "N/A" },
volume_24h: { S: info.usd_24h_vol?.toString() || "N/A" },
change_24h: { S: info.usd_24h_change?.toString() || "N/A" },
};

await dynamoDB.send(new PutItemCommand({
TableName: tableName,
Item: item,
}));

console.log(`✅ [CoinGecko] ${asset.toUpperCase()} — $${info.usd} stored`);
}

return {
statusCode: 200,
body: JSON.stringify({
message: "Finnhub + CoinGecko data updated successfully.",
stocks: STOCK_SYMBOLS.length,
cryptos: CRYPTO_ASSETS.length,
}),
};

} catch (error) {
console.error("❌ Lambda Error:", error);
return { statusCode: 500, body: "Internal Server Error" };
}
};