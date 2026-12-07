import { createHmac } from "node:crypto";

export function safeHmacSecret(value: string | undefined): string | null {
  const secret = value?.trim() || "";
  if (secret.length < 32 || secret.length > 512 || /[\r\n]/.test(secret)) return null;
  return secret;
}

export function createSummaryHeaders(
  secret: string,
  pathname: string,
  timestamp = String(Date.now()),
): Record<string, string> {
  const safeSecret = safeHmacSecret(secret);
  if (!safeSecret || !pathname.startsWith("/") || pathname.startsWith("//") || /[\r\n]/.test(pathname)) {
    throw new Error("invalid_summary_signing_config");
  }
  const message = `GET\n${pathname}\n${timestamp}`;
  const signature = createHmac("sha256", safeSecret).update(message).digest("hex");
  return {
    "X-XCL-Timestamp": timestamp,
    "X-XCL-Signature": signature,
  };
}
