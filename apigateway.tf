# API Gateway v2 (HTTP API) - for invoking API Lambda
resource "aws_apigatewayv2_api" "stock_api" {
  name          = "stock-http-api"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "api_lambda_integration" {
  api_id                 = aws_apigatewayv2_api.stock_api.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  integration_method     = "POST"
  payload_format_version = "2.0"
}

# Route: GET /price
resource "aws_apigatewayv2_route" "get_price" {
  api_id    = aws_apigatewayv2_api.stock_api.id
  route_key = "GET /price"
  target    = "integrations/${aws_apigatewayv2_integration.api_lambda_integration.id}"
}

# Stage
resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.stock_api.id
  name        = "prod"
  auto_deploy = true
}

# Allow API Gateway to invoke Lambda
resource "aws_lambda_permission" "apigw_invoke_api" {
  statement_id  = "AllowAPIGatewayInvokeAPI"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.stock_api.execution_arn}/*/*"
}

# Output the API endpoint base
output "api_invoke_url" {
  value = "${aws_apigatewayv2_api.stock_api.api_endpoint}/${aws_apigatewayv2_stage.default.name}/price"
  description = "HTTP API endpoint for GET /price"
}



	
