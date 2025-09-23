import fetch from "node-fetch";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const ddb = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const TABLE = process.env.DDB_TABLE;
const STOCK_API_KEY = process.env.STOCK_API_KEY;

export const handler = async (event) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const symbol = body.symbol || "AAPL";

    if (!STOCK_API_KEY) {
      console.error("Missing STOCK_API_KEY env variable");
      return { statusCode: 500, body: "Server not configured with API key" };
    }

    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${STOCK_API_KEY}`;
    const res = await fetch(url);

    if (!res.ok) {
      console.error("Alpha Vantage request failed:", res.status, await res.text());
      return { statusCode: res.status, body: "Failed to fetch stock data" };
    }

    const json = await res.json();
    const quote = json["Global Quote"];

    if (!quote || !quote["05. price"]) {
      console.error("No quote received", json);
      return { statusCode: 500, body: "No valid quote received" };
    }

    const price = quote["05. price"];
    const timestamp = new Date().toISOString();

    const item = {
      symbol: { S: symbol },
      timestamp: { S: timestamp },
      price: { N: String(parseFloat(price).toFixed(2)) },
      raw: { S: JSON.stringify(quote) }
    };

    await ddb.send(new PutItemCommand({
      TableName: TABLE,
      Item: item
    }));

    console.log("Inserted", symbol, price, timestamp);
    return { statusCode: 200, body: JSON.stringify({ symbol, price, timestamp }) };

  } catch (err) {
    console.error("Ingest error", err);
    return { statusCode: 500, body: "Internal server error" };
  }
};



	
