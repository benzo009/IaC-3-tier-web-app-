variable "aws_region" {
  description = "aws_region"
  type        = string
  default     = "us-east-1"

}

variable "aws_profile" {
  description = "aws_cli_profile"
  type        = string
  default     = "default"


}

variable "lambda_runtime" {
  description = " lambda runtime"
  type        = string
  default     = "nodejs20.x"

}

variable "key_pair" {
  description = "aws-ec2-key-pair"
  type        = string
  default     = "terraform-init"

}

variable "instance_type" {
  type        = string
  description = "ec2-instance-type"
  default     = "t3.micro"
}

// new update
variable "vpc_cidr" {
  description = "CIDR block for VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "dynamodb_table_name" {
  description = "Name of DynamoDB table"
  type        = string
  default     = "stock_items"
}

variable "stock_api_key_path" {
  description = "Path in SSM where the stock API key is stored"
  type        = string
  default     = "/STOCK-API/stock_api_key"
}

variable "frontend-api_gateway_path" {
  description = "path in ssm where the frontend api key is stored"
  type = string
  default = "/frontend-api/api_key"

}

variable "coin_gecko_api_key_path" {
  description = "path in ssm to coingecko api key for crypto prices"
  type = string
  default = "/coin_gecko_api/coin_gecko_api_key"
  
}


variable "news_section_api_key_path" {
  description = "api key for the news section"
  type = string
  default = "/news_section_api/news_api_key"
}
