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
