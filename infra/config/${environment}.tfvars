# Required Variables
# -------------------------
# The target region to which the resources will be deployed.
aws_region = "{{.GlobalConfig.Region}}"
# The code name of the project used for naming convention.
project_code = "{{.ProjectConfig.Code}}"

# Lambda sizing (override per environment if needed)
lambda_timeout     = 30
lambda_memory_size = 512
