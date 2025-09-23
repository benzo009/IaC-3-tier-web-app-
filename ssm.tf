########################################################
# Store Stock API Key in AWS SSM Parameter Store
########################################################

# Variable to accept the API key value
variable "stock_api_key_value" {
description = "Alpha Vantage Stock API Key"
type = string
sensitive = true
}

# Create SSM parameter
resource "aws_ssm_parameter" "stock_api_key" {
name = "/ecommerce/stock_api_key"
description = "Alpha Vantage API Key for Lambda ingestion"
type = "SecureString"
value = var.stock_api_key_value
overwrite = true

tags = {
Project = "Ecommerce-Infrastructure"
Env = "Dev"
}
}

# Data block to fetch the parameter for use in Lambda
data "aws_ssm_parameter" "stock_api_key_read" {
name = aws_ssm_parameter.stock_api_key.name
with_decryption = true
}
	
