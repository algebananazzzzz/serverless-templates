locals {
  function_name = "${var.env}-srv-func-${var.project_code}"
}

data "archive_file" "placeholder" {
  type        = "zip"
  output_path = "${path.module}/placeholder.zip"

  source {
    filename = "index.js"
    content  = <<-EOT
      exports.handler = async (event) => {
        console.log("Placeholder invocation for", process.env.STAGE);
        return { statusCode: 200, body: JSON.stringify({ ok: true, event }) };
      };
    EOT
  }
}

module "lambda_function" {
  source             = "./modules/lambda_function"
  function_name      = local.function_name
  execution_role_arn = module.execution_role.role.arn
  handler            = var.lambda_handler
  runtime            = var.lambda_runtime
  deployment_package = {
    filename         = data.archive_file.placeholder.output_path
    source_code_hash = data.archive_file.placeholder.output_base64sha256
  }
  ignore_deployment_package_changes = true

  depends_on = [archive_file.placeholder]
}

resource "aws_cloudwatch_log_group" "lambda" {
  name              = "/aws/lambda/${aws_lambda_function.this.function_name}"
  retention_in_days = 14
}
