"""
Unit tests for the Lambda handler (no AWS calls required).
Run with: python -m pytest test_app.py -v
"""
import json
import os
import unittest
from unittest.mock import MagicMock, patch

# Ensure env is set before importing app
os.environ.setdefault("DYNAMODB_TABLE", "TrainingInquiries")
os.environ.setdefault("ALLOWED_ORIGINS", "https://yourdomain.com")


def _make_event(body: dict | None = None, method: str = "POST") -> dict:
    return {
        "httpMethod": method,
        "headers": {"origin": "https://yourdomain.com"},
        "body": json.dumps(body) if body is not None else "",
        "isBase64Encoded": False,
    }


class TestValidation(unittest.TestCase):
    def setUp(self):
        # Patch DynamoDB so tests don't hit AWS
        patcher = patch("boto3.resource")
        self.mock_boto = patcher.start()
        self.mock_table = MagicMock()
        self.mock_boto.return_value.Table.return_value = self.mock_table
        self.addCleanup(patcher.stop)

        # Import after patching
        import importlib
        import app as _app
        importlib.reload(_app)
        self.handler = _app.handler

    def test_options_returns_200(self):
        event = _make_event(method="OPTIONS")
        res = self.handler(event, None)
        self.assertEqual(res["statusCode"], 200)

    def test_invalid_method_returns_405(self):
        event = _make_event(method="GET")
        res = self.handler(event, None)
        self.assertEqual(res["statusCode"], 405)

    def test_missing_fields_returns_400(self):
        event = _make_event({})
        res = self.handler(event, None)
        self.assertEqual(res["statusCode"], 400)
        body = json.loads(res["body"])
        self.assertIn("errors", body)
        self.assertEqual(len(body["errors"]), 3)

    def test_invalid_email_returns_400(self):
        event = _make_event(
            {"name": "Test", "email": "not-an-email", "message": "Hello"}
        )
        res = self.handler(event, None)
        self.assertEqual(res["statusCode"], 400)

    def test_valid_payload_returns_201(self):
        self.mock_table.put_item.return_value = {}
        event = _make_event(
            {"name": "田中 太郎", "email": "tanaka@example.com", "message": "申し込みたいです"}
        )
        res = self.handler(event, None)
        self.assertEqual(res["statusCode"], 201)
        body = json.loads(res["body"])
        self.assertIn("inquiryId", body)
        self.mock_table.put_item.assert_called_once()

    def test_invalid_json_returns_400(self):
        event = {
            "httpMethod": "POST",
            "headers": {"origin": "https://yourdomain.com"},
            "body": "not-json",
            "isBase64Encoded": False,
        }
        res = self.handler(event, None)
        self.assertEqual(res["statusCode"], 400)

    def test_cors_headers_present(self):
        self.mock_table.put_item.return_value = {}
        event = _make_event(
            {"name": "User", "email": "user@example.com", "message": "test"}
        )
        res = self.handler(event, None)
        self.assertIn("Access-Control-Allow-Origin", res["headers"])


if __name__ == "__main__":
    unittest.main()
