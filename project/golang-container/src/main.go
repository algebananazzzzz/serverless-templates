package main

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/aws/aws-lambda-go/events"
	"github.com/aws/aws-lambda-go/lambda"
)

type response struct {
	Message string `json:"message"`
	Path    string `json:"path"`
	Method  string `json:"method"`
}

func pathFromRequest(req events.APIGatewayProxyRequest) string {
	if req.Path != "" {
		return req.Path
	}
	if req.Resource != "" {
		return req.Resource
	}
	return "/"
}

func handler(ctx context.Context, req events.APIGatewayProxyRequest) (events.APIGatewayProxyResponse, error) {
	name := req.QueryStringParameters["name"]
	if name == "" {
		name = "Lambda"
	}

	body, err := json.Marshal(response{
		Message: fmt.Sprintf("Hello, %s from Go (container)!", name),
		Path:    pathFromRequest(req),
		Method:  req.HTTPMethod,
	})
	if err != nil {
		return events.APIGatewayProxyResponse{
			StatusCode: 500,
			Headers: map[string]string{
				"Content-Type": "application/json",
			},
			Body: `{"message":"failed to render response"}`,
		}, nil
	}

	return events.APIGatewayProxyResponse{
		StatusCode: 200,
		Headers: map[string]string{
			"Content-Type": "application/json",
		},
		Body: string(body),
	}, nil
}

func main() {
	fmt.Println("Starting Lambda container handler...")
	lambda.Start(handler)
}
