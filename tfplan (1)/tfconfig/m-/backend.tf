terraform {
  backend "s3" {
    bucket         = "log-app-find-me"   
    key            = "stock-pipeline/terraform.tfstate"   # path in bucket
    region         = "us-east-1"                          
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
} 
