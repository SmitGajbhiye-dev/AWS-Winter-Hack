
import json
from datetime import datetime, timezone

def lambda_handler(event, context):
    """
    Main entry point for our AWS Lambda function.
    """

    path = event.get("rawPath", "/")
    method = event.get("requestContext", {}).get(
        "http", {}
    ).get("method", "GET")

    if path == "/api/health" and method == "GET":
        return response(200, {
            "success": True,
            "message": "BlanketRun API is running!",
            "project": "BlanketRun",
            "timestamp": datetime.now(timezone.utc).isoformat()
        })

    return response(404, {
        "success": False,
        "message": "Endpoint not found"
    })


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
        },
        "body": json.dumps(body)
    }
