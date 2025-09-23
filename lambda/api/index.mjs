import { DynamoDBClient, QueryCommand } from "@aws-sdk/client-dynamodb";

const ddb = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const TABLE = process.env.DDB_TABLE;

export const handler = async (event) => {
  try {
    // GET /price?symbol=AAPL
    const symbol = (event.queryStringParameters && event.queryStringParameters.symbol) || "AAPL";

    const params = {
      TableName: TABLE,
      KeyConditionExpression: "symbol = :s",
      ExpressionAttributeValues: {
        ":s": { S: symbol }
      },
      ScanIndexForward: false,
      Limit: 1
    };

    const result = await ddb.send(new QueryCommand(params));
    const item = (result.Items && result.Items[0]) || null;

    if (!item) {
      return { statusCode: 404, body: JSON.stringify({ message: "No data" }) };
    }

    const price = item.price.N;
    const timestamp = item.timestamp.S;

    return { statusCode: 200, body: JSON.stringify({ symbol, price, timestamp }) };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
