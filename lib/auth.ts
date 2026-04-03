import { createHash } from "crypto"

export const AUTH_COOKIE_NAME = "nightshift-auth"
export const AUTH_TOKEN = createHash("sha256")
  .update("nightshift-auth-secret")
  .digest("hex")
  .slice(0, 32)
