data "archive_file" "proxy_zip" {
  type        = "zip"
  source_dir  = "${path.module}/lambda/proxy"
  output_path = "${path.module}/build/proxy.zip"
}

# Proxy Lambda Function
resource "aws_lambda_function" "frontend-proxy_lambda" {
  function_name = "frontend-proxy-lambda"
  handler       = "lambda_proxy.handler"
  runtime       = var.lambda_runtime
  role          = aws_iam_role.frontend-proxy_lambda_role.arn
  filename         = data.archive_file.proxy_zip.output_path
  source_code_hash = data.archive_file.proxy_zip.output_base64sha256
  timeout = 15

  environment {
    variables = {
    aws_region = var.aws_region
      TARGET_FRONTEND_API_URL  = "https://eyjai8am34.execute-api.us-east-1.amazonaws.com/prod" # <-- API gateway
      API_KEY_PATH             = var.frontend-api_gateway_path
    }
  }
}

# IAM Role for Proxy Lambda
# ===================================================
resource "aws_iam_role" "frontend-proxy_lambda_role" {
name = "proxy-lambda-role"
assume_role_policy = jsonencode({
Version = "2012-10-17"
Statement = [{
Action = "sts:AssumeRole"
Effect = "Allow"
Principal = {
Service = "lambda.amazonaws.com"
}
}]
})
}

# ===================================================
# IAM Policy for Proxy Lambda (SSM + Logs)
# ===================================================
resource "aws_iam_role_policy" "proxy_lambda_policy" {
name = "proxy-lambda-policy"
role = aws_iam_role.frontend-proxy_lambda_role.id
policy = jsonencode({
Version = "2012-10-17"
Statement = [
{
Effect = "Allow"
Action = [
"ssm:GetParameter"
]
Resource = "arn:aws:ssm:us-east-1:${data.aws_caller_identity.current.account_id}:parameter/*"
},
{
Effect = "Allow"
Action = [
"logs:CreateLogGroup",
"logs:CreateLogStream",
"logs:PutLogEvents"
]
Resource = "*"
}
]
})
}



	
resource "aws_cloudwatch_log_group" "frontend_api_proxy_logs" {
  name =  "/aws/lambda/frontend-proxy-lambda"
  retention_in_days = 7
}