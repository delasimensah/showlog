const WRONG_PASSWORD_MESSAGE = "Email or password is wrong.";

const ACCOUNT_TAKEN_MESSAGE = "This app already has an account.";

const TOO_MANY_TRIES_MESSAGE =
  "Too many wrong tries. Wait a few minutes and try again.";

const FALLBACK_MESSAGE =
  "Could not sign in. Check your connection and try again.";

const KNOWN_MESSAGES: { match: string; message: string }[] = [
  { match: ACCOUNT_TAKEN_MESSAGE, message: ACCOUNT_TAKEN_MESSAGE },
  { match: "TooManyFailedAttempts", message: TOO_MANY_TRIES_MESSAGE },
  { match: "InvalidAccountId", message: WRONG_PASSWORD_MESSAGE },
  { match: "Invalid account ID", message: WRONG_PASSWORD_MESSAGE },
  { match: "InvalidSecret", message: WRONG_PASSWORD_MESSAGE },
  { match: "Invalid login credentials", message: WRONG_PASSWORD_MESSAGE },
  { match: "Invalid credentials", message: WRONG_PASSWORD_MESSAGE },
];

function readField(value: unknown, field: string): unknown {
  return typeof value === "object" && value !== null && field in value
    ? (value as Record<string, unknown>)[field]
    : undefined;
}

/**
 * Map a sign-in failure to a message the user can act on.
 *
 * The server sends its own message in a ConvexError's `data`. Production
 * Convex replaces any other server error with "Server Error", and a dropped
 * connection has its own technical text, so those show the fallback instead
 * of raw error text.
 */
export const handleAuthError = (
  error: unknown
): { message: string; code?: string } => {
  const code = readField(error, "code");
  const codeText =
    typeof code === "string" && code.length > 0 ? code : undefined;

  const serverMessage = readField(readField(error, "data"), "message");
  if (typeof serverMessage === "string" && serverMessage.length > 0) {
    return { message: serverMessage, code: codeText };
  }

  const rawMessage = readField(error, "message");
  const text = typeof rawMessage === "string" ? rawMessage.toLowerCase() : "";
  const known = KNOWN_MESSAGES.find(({ match }) =>
    text.includes(match.toLowerCase())
  );

  return { message: known?.message ?? FALLBACK_MESSAGE, code: codeText };
};
