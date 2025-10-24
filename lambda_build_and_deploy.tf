# Make sure you have lambda/ingest and lambda/api directories with index.js & package.json
data "archive_file" "ingest_zip" {
  type        = "zip"
  source_dir  = "${path.module}/lambda/ingest"
  output_path = "${path.module}/build/ingest.zip"
}

data "archive_file" "api_zip" {
  type        = "zip"
  source_dir  = "${path.module}/lambda/api"
  output_path = "${path.module}/build/api.zip"
}

# Ingest Lambda (scheduled)
resource "aws_lambda_function" "ingest" {
  function_name    = "stock-ingest"
  role             = aws_iam_role.lambda_exec.arn
  handler          = "index.handler"
  runtime          = var.lambda_runtime
  filename         = data.archive_file.ingest_zip.output_path
  source_code_hash = data.archive_file.ingest_zip.output_base64sha256

  environment {
    variables = {
       COIN_GECKO_API_KEY_PATH = var.coin_gecko_api_key_path
      DDB_TABLE     = aws_dynamodb_table.stock_items.name
      STOCK_API_KEY_PATH = var.stock_api_key_path
      aws_region = var.aws_region
    }
  }
}

# API Lambda (invoked via API Gateway to fetch latest price)
resource "aws_lambda_function" "api" {
  function_name    = "stock-api"
  filename         = data.archive_file.api_zip.output_path
  source_code_hash = data.archive_file.api_zip.output_base64sha256
  handler          = "index.handler"
  runtime          = var.lambda_runtime
  role             = aws_iam_role.lambda_exec.arn
  timeout          = 10

  environment {
    variables = {
     DDB_TABLE     = aws_dynamodb_table.stock_items.name
    aws_region = "us-east-1"
    }
  }
}

