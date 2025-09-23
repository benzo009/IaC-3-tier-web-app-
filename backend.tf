terraform {
  backend "s3" {
    bucket         = "log-app-find-me-v2"   
    key            = "stock-pipeline/terraform.tfstate"   # path in bucket
    region         = "us-east-1"                          
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
} 
