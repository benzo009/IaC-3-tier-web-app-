import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const ssm = new SSMClient({ region: process.env.AWS_REGION || "us-east-1" });

export const handler = async (event) => {
try {
// Get key from SSM
const param = await ssm.send(new GetParameterCommand({
Name: "/news_section_api/news_api_key",
WithDecryption: true
}));
const apiKey = param.Parameter.Value;

// Category from query params
const category = event.queryStringParameters?.category || "general";
const pageSize = event.queryStringParameters?.pageSize || 20;

const url = `https://newsapi.org/v2/top-headlines?category=${category}&language=en&pageSize=${pageSize}&apiKey=${apiKey}`;

const response = await fetch(url);
const data = await response.json();

return {
statusCode: 200,
headers: {
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Methods": "GET",
},
body: JSON.stringify(data.articles || []),
};
} catch (err) {
console.error("Error fetching news:", err);
return {
statusCode: 500,
headers: { "Access-Control-Allow-Origin": "*" },
body: JSON.stringify({ error: "Failed to fetch news" }),
};
}
};