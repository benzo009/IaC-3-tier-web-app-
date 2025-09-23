output "frontend_url" {
  value       = aws_lb.frontend_alb.dns_name
  description = "Frontend ALB DNS"
}

output "dynamodb_table_name" {
  value       = aws_dynamodb_table.stock_prices.name
  description = "DynamoDB table for stock prices"
}

output "ingest_lambda_arn" {
  value = aws_lambda_function.ingest.arn
}

output "api_lambda_arn" {
  value = aws_lambda_function.api.arn
}

output "http_api_url" {
  value = aws_apigatewayv2_api.stock_api.api_endpoint
  description = "Base HTTP API endpoint (without stage-Suffix)"
}


	
