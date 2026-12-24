import { ConvexCredentials } from "@convex-dev/auth/providers/ConvexCredentials";
import { createAccount, retrieveAccount } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import { Scrypt } from "lucia";

import { ERROR_CODES } from "./errors";
import { ACCOUNT_TAKEN_MESSAGE } from "./singleAccount";

export const PASSWORD_PROVIDER_ID = "password";

export const WRONG_PASSWORD_MESSAGE = "Email or password is wrong.";

export const TOO_MANY_TRIES_MESSAGE =
  "Too many wrong tries. Wait a few minutes and try again.";

const MIN_PASSWORD_LENGTH = 8;

const NOT_A_HASH = "invalid";

const PHONE_MESSAGES: { match: string; message: string }[] = [
  { match: "InvalidAccountId", message: WRONG_PASSWORD_MESSAGE },
  { match: "InvalidSecret", message: WRONG_PASSWORD_MESSAGE },
  { match: "TooManyFailedAttempts", message: TOO_MANY_TRIES_MESSAGE },
  { match: ACCOUNT_TAKEN_MESSAGE, message: ACCOUNT_TAKEN_MESSAGE },
];

type PasswordProfile = { email: string; name?: string };

type Authorize = Parameters<typeof ConvexCredentials>[0]["authorize"];

function readProfile(params: Record<string, unknown>): PasswordProfile {
  const email = params.email;
  if (typeof email !== "string" || email.length === 0) {
    throw new Error("Email is required");
  }

  const name = typeof params.name === "string" ? params.name.trim() : "";

  return {
    email: email.trim().toLowerCase(),
    ...(name.length > 0 ? { name } : {}),
  };
}

function readPassword(params: Record<string, unknown>, flow: string) {
  const password = params.password;
  if (typeof password !== "string") {
    throw new Error(`Missing \`password\` param for \`${flow}\` flow`);
  }

  return password;
}

/**
 * Production Convex hides a plain error's text from the phone and sends only
 * "Server Error". A ConvexError keeps its message, so known failures are
 * passed on that way. Anything else is thrown unchanged.
 */
function toPhoneError(error: unknown): unknown {
  if (error instanceof ConvexError || !(error instanceof Error)) {
    return error;
  }

  const known = PHONE_MESSAGES.find(({ match }) =>
    error.message.includes(match)
  );

  return known === undefined
    ? error
    : new ConvexError({ code: ERROR_CODES.INVALID, message: known.message });
}

/**
 * The slow Scrypt check runs here, in the sign-in action, instead of in the
 * auth mutation. Convex stops a mutation after one second, and Scrypt can
 * take longer than that.
 *
 * The mutation still owns the failed-attempt limit. After the action checks
 * the password, it hands the mutation the stored hash when the password was
 * right, or a value that can never match when it was wrong. The mutation only
 * compares the two strings, then records the failure or clears the count as
 * before. That mutation is internal, so a phone cannot send it a hash.
 */
const authorizePassword: Authorize = async (params, ctx) => {
  const flow = params.flow;
  const profile = readProfile(params);

  if (flow === "signUp") {
    const password = readPassword(params, flow);
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error("Invalid password");
    }

    const { user } = await createAccount(ctx, {
      provider: PASSWORD_PROVIDER_ID,
      account: { id: profile.email, secret: password },
      profile,
    });

    return { userId: user._id };
  }

  if (flow === "signIn") {
    const password = readPassword(params, flow);

    const { account } = await retrieveAccount(ctx, {
      provider: PASSWORD_PROVIDER_ID,
      account: { id: profile.email },
    });

    const storedHash = typeof account.secret === "string" ? account.secret : "";
    const isRight =
      storedHash.length > 0 &&
      (await new Scrypt().verify(storedHash, password));

    const { user } = await retrieveAccount(ctx, {
      provider: PASSWORD_PROVIDER_ID,
      account: {
        id: profile.email,
        secret: isRight ? storedHash : NOT_A_HASH,
      },
    });

    return { userId: user._id };
  }

  throw new Error('Missing `flow` param, it must be "signUp" or "signIn"');
};

export function ShowlogPassword() {
  return ConvexCredentials({
    id: PASSWORD_PROVIDER_ID,
    authorize: async (params, ctx) => {
      try {
        return await authorizePassword(params, ctx);
      } catch (error) {
        throw toPhoneError(error);
      }
    },
    crypto: {
      async hashSecret(password) {
        return await new Scrypt().hash(password);
      },
      async verifySecret(checkedHash, storedHash) {
        return checkedHash === storedHash;
      },
    },
  });
}
