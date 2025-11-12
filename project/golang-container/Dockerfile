# Stage 1: Build Go binary
FROM golang:1.23-alpine AS builder

WORKDIR /app

RUN apk add --no-cache git

COPY src/go.mod src/go.sum ./
RUN go mod download

COPY src/ .
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o bootstrap main.go

# Stage 2: Lambda-compatible runtime
FROM public.ecr.aws/lambda/provided:al2

# Copy built binary to /var/runtime/bootstrap (Lambda expects it here)
COPY --from=builder /app/bootstrap /var/runtime/bootstrap
RUN chmod +x /var/runtime/bootstrap

# Lambda runtime automatically invokes /var/runtime/bootstrap
CMD ["/var/runtime/bootstrap"]
