import crypto from "crypto";

export function generateApplicationRef(): string {
  const now = new Date();
  const datePart = `${now.getUTCFullYear()}${String(
    now.getUTCMonth() + 1
  ).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}`;
  const randomPart = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `FG-${datePart}-${randomPart}`;
}
