import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const ssm = new SSMClient({ region: process.env.AWS_REGION || "us-east-1" });

export const handler = async (event) => {
console.log("🔹 Incoming Event:", JSON.stringify(event));

try {
const ssmResponse = await ssm.send(
new GetParameterCommand({
Name: process.env.frontend_api_gateway_path,
WithDecryption: true,
})
);

const apiKey = ssmResponse.Parameter.Value;
const baseUrl = process.env.TARGET_FRONTEND_API_URL;

const path = event.rawPath || event.path || "";
const query = event.rawQueryString ? `?${event.rawQueryString}` : "";
const targetUrl = `${baseUrl}${path}${query}`;
console.log(`➡️ Proxying request to: ${targetUrl}`);

const method = event.requestContext?.http?.method || event.httpMethod || "GET";
const bodyContent = method !== "GET" && method !== "HEAD" && event.body ? event.body : null;

const response = await fetch(targetUrl, {
method,
headers: {
"x-api-key": apiKey,
"Content-Type": "application/json",
},
body: bodyContent,
});

const data = await response.json();

return {
statusCode: response.status,
headers: {
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
"Access-Control-Allow-Headers": "Content-Type, x-api-key",
"Content-Type": "application/json",
},
body: JSON.stringify(data),
};

} catch (err) {
console.error("❌ Proxy Lambda Error:", err);
return {
statusCode: 500,
headers: {
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
"Access-Control-Allow-Headers": "Content-Type, x-api-key",
"Content-Type": "application/json",
},
body: JSON.stringify({
error: "Internal Server Error",
message: err.message,
}),
};
}
};