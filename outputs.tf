output "frontend_url" {
  value       = aws_lb.frontend_alb.dns_name
  description = "Frontend ALB DNS"
}

output "dynamodb_table_name" {
  value       = var.dynamodb_table_name
  description = "DynamoDB table for stock prices"
}

output "ingest_lambda_arn" {
  value = aws_lambda_function.ingest.arn
}

output "api_lambda_arn" {
  value = aws_lambda_function.api.arn
}


