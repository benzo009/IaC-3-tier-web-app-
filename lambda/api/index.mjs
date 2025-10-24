import { DynamoDBClient, QueryCommand } from "@aws-sdk/client-dynamodb";

// Initialize DynamoDB client
const ddb = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const TABLE = process.env.DDB_TABLE;

export const handler = async (event) => {
try {
// 🔹 Get query parameters
const queryParams = event.queryStringParameters || {};
const symbol = (queryParams.symbol || "AAPL").toUpperCase();

// 🔹 Query DynamoDB for the latest record
const dbRes = await ddb.send(
new QueryCommand({
TableName: TABLE,
KeyConditionExpression: "symbol = :s",
ExpressionAttributeValues: {
":s": { S: symbol },
},
ScanIndexForward: false, // descending order
Limit: 1,
})
);

// 🔹 No data found
if (!dbRes.Items || dbRes.Items.length === 0) {
return {
statusCode: 404,
headers: {
"Content-Type": "application/json",
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Methods": "GET, OPTIONS",
},
body: JSON.stringify({
error: "NotFound",
message: `Price for symbol '${symbol}' is not available at the moment.`,
}),
};
}

// 🔹 Extract item data
const item = dbRes.Items[0];
const stockData = {
symbol: item.symbol?.S || null,
timestamp: item.timestamp?.S || null,
price: item.price?.S || null,
open: item.open?.S || null,
high: item.high?.S || null,
low: item.low?.S || null,
volume: item.volume?.S || null,
previous_close: item.previous_close?.S || null,
change: item.change?.S || null,
change_percent: item.change_percent?.S || null,
};

// 🔹 Success response
return {
statusCode: 200,
headers: {
"Content-Type": "application/json",
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Methods": "GET, OPTIONS",
},
body: JSON.stringify(stockData),
};

} catch (err) {
// 🔹 Catch all errors
console.error("❌ Lambda Error:", err);
return {
statusCode: 500,
headers: {
"Content-Type": "application/json",
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Methods": "GET, OPTIONS",
},
body: JSON.stringify({
error: "InternalError",
message: "Price data is not available at the moment.",
}),
};
}
};