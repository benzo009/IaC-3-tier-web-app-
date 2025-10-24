# Create SSM parameter
resource "aws_ssm_parameter" "stock_api_key" {
  name        = "/STOCK-API/stock_api_key"
  description = "finnhub API Key for Lambda ingestion"
  type        = "SecureString"
  value       = var.stock_api_key_value
  overwrite   = true

  tags = {
    Project = "STOCK API"
    Env     = "Dev"
  }
}

# Variable to accept the API key value
variable "stock_api_key_value" {
  description = "finnhub Stock API Key"
  type        = string
  sensitive   = true
}


# Create SSM parameter for coingecko api
resource "aws_ssm_parameter" "coin_gecko_api" {
  name        = "/coin_gecko_api/coin_gecko_api_key"
  description = "coin_gecko API Key for Lambda ingestion"
  type        = "SecureString"
  value       = var.coin_gecko_api_key_value
  overwrite   = true

  tags = {
    Project = "coin gecko api"
    Env     = "Dev"
  }
}

# Variable to accept the API key value
variable "coin_gecko_api_key_value" {
  description = "coin gecko API Key"
  type        = string
  sensitive   = true
}




# Create SSM parameter for coingecko api
resource "aws_ssm_parameter" "fronend_api_key" {
  name        = "/fronend-api/api_key"
  description = "fronend api key "
  type        = "SecureString"
  value       = var.frontend_api_key_value
  overwrite   = true

  tags = {
    Project = "FRONTEND api"
    Env     = "Dev"
  }
}

# Variable to accept the API key value
variable "frontend_api_key_value" {
  description = "API KEY FOR FRONTEND (REST API)"
  type        = string
  sensitive   = true
}

