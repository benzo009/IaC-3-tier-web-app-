terraform {
  backend "s3" {
    bucket       = "log-app-find-me-v2"
    key          = "stock-pipeline/terraform.tfstate" # path in bucket
    region       = "us-east-1"
    use_lockfile = false
    encrypt      = true
  }
}
