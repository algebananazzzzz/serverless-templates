variable "lambda_runtime" {
  description = "Lambda runtime identifier for the zip-based function."
  default     = "nodejs20.x"
}

variable "lambda_handler" {
  description = "Handler entrypoint for the Lambda function."
  default     = "index.handler"
}

variable "lambda_timeout" {
  description = "Function timeout in seconds."
  type        = number
  default     = 30
}

variable "lambda_memory_size" {
  description = "Memory (MB) allocated to the function."
  type        = number
  default     = 512
}
