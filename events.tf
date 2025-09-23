# Schedule rule - invoke ingest Lambda
resource "aws_cloudwatch_event_rule" "ingest_sched" {
  name                = "stock-ingest-schedule"
  description         = "Invoke ingest Lambda every 5 minute"
  schedule_expression = "rate(5 minute)"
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

