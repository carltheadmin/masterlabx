import assert from "node:assert/strict";
import test from "node:test";
import { getRegistrationErrorMessage } from "@/lib/auth-errors";

test("signup auth failures provide actionable safe guidance", () => {
  assert.match(getRegistrationErrorMessage({ code: "over_email_send_rate_limit" }), /wait a few minutes/i);
  assert.match(getRegistrationErrorMessage({ message: "User already registered" }), /logging in|Forgot password/i);
  assert.match(getRegistrationErrorMessage({ message: "Error sending confirmation email" }), /verification email/i);
  assert.match(getRegistrationErrorMessage({ message: "Database error saving new user" }), /setting up your account/i);
  assert.match(getRegistrationErrorMessage({ message: "unexpected provider failure" }), /contact support/i);
});
