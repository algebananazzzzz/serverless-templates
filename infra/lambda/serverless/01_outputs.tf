output "function_name" {
  value = module.lambda_function.function.function_name
}

output "function_arn" {
  value = module.lambda_function.function.arn
}

output "execution_role_arn" {
  value = aws_iam_role.lambda_execution.arn
}
