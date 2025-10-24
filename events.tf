# Schedule rule - invoke ingest Lambda
resource "aws_cloudwatch_event_rule" "ingest_sched" {
  name                = "stock-data-schedule"
  description         = "Triggers Lambda to fetch and store stock data periodically"
  schedule_expression = "rate(60 minutes)"
}



resource "aws_cloudwatch_event_target" "ingest_target" {
  rule      = aws_cloudwatch_event_rule.ingest_sched.name
  target_id = "stock-ingest"
  arn       = aws_lambda_function.ingest.arn
}

resource "aws_lambda_permission" "allow_eventbridge" {
  statement_id  = "AllowEventBridgeInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.ingest.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.ingest_sched.arn
}

