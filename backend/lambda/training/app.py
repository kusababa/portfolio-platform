"""
Training inquiry Lambda handler.
Receives JSON { name, email, message } via API Gateway proxy integration,
validates input, and persists to DynamoDB.
"""

import json
import os
import uuid
import re
import logging
from datetime import datetime, timezone

import boto3
from botocore.exceptions import ClientError

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
DYNAMODB_TABLE = os.environ.get("DYNAMODB_TABLE", "TrainingInquiries")
ALLOWED_ORIGINS = os.environ.get(
    "ALLOWED_ORIGINS", "https://yourdomain.com"
).split(",")

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(DYNAMODB_TABLE)

# ---------------------------------------------------------------------------
# CORS helpers
# ---------------------------------------------------------------------------

def _cors_headers(origin: str | None) -> dict:
    """Return CORS headers, allowing the request origin if it is whitelisted."""
    allowed = origin if (origin and origin in ALLOWED_ORIGINS) else ALLOWED_ORIGINS[0]
    return {
        "Access-Control-Allow-Origin": allowed,
        "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key",
        "Access-Control-Allow-Methods": "POST,OPTIONS",
        "Content-Type": "application/json",
    }


def _response(status: int, body: dict, origin: str | None = None) -> dict:
    return {
        "statusCode": status,
        "headers": _cors_headers(origin),
        "body": json.dumps(body, ensure_ascii=False),
    }

# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MAX_NAME_LEN = 100
MAX_EMAIL_LEN = 254
MAX_MESSAGE_LEN = 2000


def _validate(payload: dict) -> list[str]:
    """Return list of validation error messages (empty = valid)."""
    errors: list[str] = []

    name = payload.get("name", "")
    email = payload.get("email", "")
    message = payload.get("message", "")

    if not isinstance(name, str) or not name.strip():
        errors.append("name は必須です")
    elif len(name) > MAX_NAME_LEN:
        errors.append(f"name は {MAX_NAME_LEN} 文字以内で入力してください")

    if not isinstance(email, str) or not email.strip():
        errors.append("email は必須です")
    elif len(email) > MAX_EMAIL_LEN:
        errors.append(f"email は {MAX_EMAIL_LEN} 文字以内で入力してください")
    elif not EMAIL_RE.match(email.strip()):
        errors.append("email の形式が正しくありません")

    if not isinstance(message, str) or not message.strip():
        errors.append("message は必須です")
    elif len(message) > MAX_MESSAGE_LEN:
        errors.append(f"message は {MAX_MESSAGE_LEN} 文字以内で入力してください")

    return errors

# ---------------------------------------------------------------------------
# Main handler
# ---------------------------------------------------------------------------

def handler(event: dict, context) -> dict:
    """Lambda entry point."""
    origin = (event.get("headers") or {}).get("origin") or \
             (event.get("headers") or {}).get("Origin")

    # Handle CORS preflight
    http_method = event.get("httpMethod", "")
    if http_method == "OPTIONS":
        return _response(200, {"message": "ok"}, origin)

    # Only allow POST
    if http_method != "POST":
        return _response(405, {"message": "Method Not Allowed"}, origin)

    # Parse body
    raw_body = event.get("body") or ""
    is_base64 = event.get("isBase64Encoded", False)
    if is_base64:
        import base64
        raw_body = base64.b64decode(raw_body).decode("utf-8")

    try:
        payload = json.loads(raw_body) if raw_body else {}
    except json.JSONDecodeError:
        return _response(400, {"message": "リクエストボディが不正なJSON形式です"}, origin)

    # Validate
    errors = _validate(payload)
    if errors:
        return _response(400, {"message": "バリデーションエラー", "errors": errors}, origin)

    # Build item
    inquiry_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()

    item = {
        "inquiryId": inquiry_id,
        "name": payload["name"].strip(),
        "email": payload["email"].strip().lower(),
        "message": payload["message"].strip(),
        "createdAt": created_at,
        "status": "new",
    }

    # Save to DynamoDB
    try:
        table.put_item(Item=item)
        logger.info("Saved inquiry %s from %s", inquiry_id, item["email"])
    except ClientError as e:
        logger.error("DynamoDB error: %s", e.response["Error"]["Message"])
        return _response(
            500,
            {"message": "データの保存中にエラーが発生しました。しばらくしてから再度お試しください。"},
            origin,
        )

    return _response(
        201,
        {
            "message": "お問い合わせを受け付けました。2〜3営業日以内にご連絡いたします。",
            "inquiryId": inquiry_id,
        },
        origin,
    )
