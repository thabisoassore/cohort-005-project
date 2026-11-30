// GitHub rejects an issue title over 256 characters and a body over 65,536.
// The description stops short of the body limit to leave room for the
// "Sent from …" line the issue body starts with.
export const FEEDBACK_LIMITS = {
  title: 256,
  description: 60_000,
} as const;
