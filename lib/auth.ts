export const AUTH_COOKIE_NAME = "nightshift-auth"
// Pre-computed SHA-256 of "nightshift-auth-secret", sliced to 32 chars.
// Using a static value avoids importing Node.js crypto, which is
// unavailable in the Vercel Edge Runtime where middleware executes.
export const AUTH_TOKEN = "87faf12ae3323c1aaf184343dd42c501"
