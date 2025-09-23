variable "aws_region" {
  description = "aws_region"
  type = string
  default = "us-east-1"
  
}

variable "aws_profile" {
  description = "aws_cli_profile"
  type = string
  default = "default"

  
}

variable "lambda_runtime" {
  description = " lambda runtime"
  type = string
  default = "nodejs22.x"
  
}

variable "key_pair" {
  description = "aws-ec2-key-pair"
  type = string
  default = "terraform-init"
  
}

variable "stock_api_key_path" {
  description = "Path in SSM where the stock API key is stored"
  type        = string
  default     = "/ecommerce/stock_api_key"
}