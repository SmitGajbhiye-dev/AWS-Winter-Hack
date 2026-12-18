
from handler import lambda_handler

event = {
    "rawPath": "/api/health",
    "requestContext": {
        "http": {
            "method": "GET"
        }
    }
}

result = lambda_handler(event, None)

print("Status:", result["statusCode"])
print("Response:", result["body"])
