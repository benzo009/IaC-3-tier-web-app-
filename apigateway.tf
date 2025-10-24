# ===================================================
# API Gateway (REST API)
# ===================================================

resource "aws_api_gateway_rest_api" "stock_api" {
name = "stock-api"
description = "REST API for stock price retrieval"
endpoint_configuration {
types = ["EDGE"]
}
}

# Resource (the "/price" route)
resource "aws_api_gateway_resource" "price" {
rest_api_id = aws_api_gateway_rest_api.stock_api.id
parent_id = aws_api_gateway_rest_api.stock_api.root_resource_id
path_part = "price"
}

# Method (GET)
resource "aws_api_gateway_method" "get_price" {
rest_api_id = aws_api_gateway_rest_api.stock_api.id
resource_id = aws_api_gateway_resource.price.id
http_method = "GET"
authorization = "NONE"
api_key_required = true
}

# Integration (connect to Lambda)
resource "aws_api_gateway_integration" "lambda_integration" {
rest_api_id = aws_api_gateway_rest_api.stock_api.id
resource_id = aws_api_gateway_resource.price.id
http_method = aws_api_gateway_method.get_price.http_method
integration_http_method = "POST"
type = "AWS_PROXY"
uri = aws_lambda_function.api.invoke_arn
}

# Lambda Permission (allow API Gateway to invoke)
resource "aws_lambda_permission" "apigw_invoke" {
statement_id = "AllowAPIGatewayInvoke"
action = "lambda:InvokeFunction"
function_name = aws_lambda_function.api.function_name
principal = "apigateway.amazonaws.com"
source_arn = "${aws_api_gateway_rest_api.stock_api.execution_arn}/*/*"
}

# Deployment
resource "aws_api_gateway_deployment" "stock_deploy" {
rest_api_id = aws_api_gateway_rest_api.stock_api.id
depends_on = [
aws_api_gateway_integration.lambda_integration
]
}


resource "aws_iam_role" "api_gateway_cloudwatch_role" {
name = "APIGatewayCloudWatchLogsRole"

assume_role_policy = jsonencode({
Version = "2012-10-17"
Statement = [
{
Effect = "Allow"
Principal = {
Service = "apigateway.amazonaws.com"
}
Action = "sts:AssumeRole"
}
]
})
}

resource "aws_iam_role_policy_attachment" "api_gateway_cloudwatch_role_attach" {
role = aws_iam_role.api_gateway_cloudwatch_role.name
policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonAPIGatewayPushToCloudWatchLogs"
}

# Stage
resource "aws_api_gateway_stage" "prod" {
deployment_id = aws_api_gateway_deployment.stock_deploy.id
rest_api_id = aws_api_gateway_rest_api.stock_api.id
stage_name = "prod"

access_log_settings {
destination_arn = aws_cloudwatch_log_group.api_logs.arn
format = jsonencode({
requestId = "$context.requestId"
sourceIp = "$context.identity.sourceIp"
httpMethod = "$context.httpMethod"
resourcePath = "$context.resourcePath"
status = "$context.status"
})
}

variables = {
lambdaAlias = "live"
}
depends_on = [ aws_api_gateway_account.account ]
}

# CloudWatch logs
resource "aws_cloudwatch_log_group" "api_logs" {
name = "/aws/api-gateway/stock-api"
retention_in_days = 7
}

# ===================================================
# API Key + Usage Plan + SSM Storage
# ===================================================

# API Key
resource "aws_api_gateway_api_key" "stock_key" {
name = "StockAPIKey"
description = "API Key for frontend access"
enabled = true
}

# Usage Plan
resource "aws_api_gateway_usage_plan" "stock_usage_plan" {
name = "StockAPIUsagePlan"

api_stages {
api_id = aws_api_gateway_rest_api.stock_api.id
stage = aws_api_gateway_stage.prod.stage_name
}

throttle_settings {
burst_limit = 5
rate_limit = 10
}
}

# Usage Plan Key
resource "aws_api_gateway_usage_plan_key" "stock_usage_key" {
key_id = aws_api_gateway_api_key.stock_key.id
key_type = "API_KEY"
usage_plan_id = aws_api_gateway_usage_plan.stock_usage_plan.id
}


# ===================================================
# Output
# ===================================================

output "api_invoke_url" {
value = "https://${aws_api_gateway_rest_api.stock_api.id}.execute-api.${var.aws_region}.amazonaws.com/${aws_api_gateway_stage.prod.stage_name}/price"
}

output "api_key" {
description = "Frontend API Key"
value = aws_api_gateway_api_key.stock_key.value
sensitive = true
}


# ===================================================
# API Gateway Account (link CloudWatch role)
# ===================================================
resource "aws_api_gateway_account" "account" {
cloudwatch_role_arn = aws_iam_role.api_gateway_cloudwatch_role.arn

depends_on = [
aws_iam_role_policy_attachment.api_gateway_cloudwatch_role_attach
]
}