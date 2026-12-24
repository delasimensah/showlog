/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { beforeAll, describe, expect, it } from "vitest";

import { api } from "../../_generated/api";
import schema from "../../schema";
import { modulesFromConvexRoot } from "../../testModules";
import {
  TOO_MANY_TRIES_MESSAGE,
  WRONG_PASSWORD_MESSAGE,
} from "../passwordProvider";
import { ACCOUNT_TAKEN_MESSAGE } from "../singleAccount";

const modules = modulesFromConvexRoot(
  import.meta.glob([
    "../../*.ts",
    "../../*/*.ts",
    "../../lib/*.ts",
    "../../_generated/**/*.js",
    "!../../*.test.ts",
    "!../../*/*.test.ts",
  ]),
  "lib"
);

const EMAIL = "me@example.com";
const PASSWORD = "right-password";

async function makePrivateKeyPem() {
  const { privateKey } = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"]
  );

  const der = await crypto.subtle.exportKey("pkcs8", privateKey);
  const base64 = btoa(String.fromCharCode(...new Uint8Array(der)));
  const lines = base64.match(/.{1,64}/g)?.join("\n") ?? "";

  return `-----BEGIN PRIVATE KEY-----\n${lines}\n-----END PRIVATE KEY-----`;
}

async function signUp(t: ReturnType<typeof convexTest>) {
  return await t.action(api.auth.signIn, {
    provider: "password",
    params: { flow: "signUp", email: EMAIL, name: "Ada", password: PASSWORD },
  });
}

async function signInWith(t: ReturnType<typeof convexTest>, password: string) {
  return await t.action(api.auth.signIn, {
    provider: "password",
    params: { flow: "signIn", email: EMAIL, password },
  });
}

function phoneMessage(message: string) {
  return { data: { message } };
}

beforeAll(async () => {
  process.env.JWT_PRIVATE_KEY = await makePrivateKeyPem();
  process.env.CONVEX_SITE_URL = "https://showlog.test";
});

describe("ShowlogPassword", () => {
  it("signs in with the right password and stores only a Scrypt hash", async () => {
    const t = convexTest(schema, modules);
    await signUp(t);

    const result = await signInWith(t, PASSWORD);

    const storedSecret = await t.run(async (ctx) => {
      const account = await ctx.db.query("authAccounts").first();
      return account?.secret ?? "";
    });

    expect(result.tokens?.token).toBeTruthy();
    expect(storedSecret).not.toContain(PASSWORD);
    expect(storedSecret.split(":")).toHaveLength(2);
  });

  it("refuses a wrong password and counts the failed attempt", async () => {
    const t = convexTest(schema, modules);
    await signUp(t);

    await expect(signInWith(t, "wrong-password")).rejects.toMatchObject(
      phoneMessage(WRONG_PASSWORD_MESSAGE)
    );

    const attemptsLeft = await t.run(async (ctx) => {
      const limit = await ctx.db.query("authRateLimits").first();
      return limit?.attemptsLeft;
    });

    expect(attemptsLeft).toBe(9);
  });

  it("refuses even the right password after ten wrong ones in an hour", async () => {
    const t = convexTest(schema, modules);
    await signUp(t);

    for (let attempt = 0; attempt < 10; attempt++) {
      await expect(signInWith(t, "wrong-password")).rejects.toMatchObject(
        phoneMessage(WRONG_PASSWORD_MESSAGE)
      );
    }

    await expect(signInWith(t, PASSWORD)).rejects.toMatchObject(
      phoneMessage(TOO_MANY_TRIES_MESSAGE)
    );
  });

  it("refuses a phone that sends the stored hash as the password", async () => {
    const t = convexTest(schema, modules);
    await signUp(t);

    const storedSecret = await t.run(async (ctx) => {
      const account = await ctx.db.query("authAccounts").first();
      return account?.secret ?? "";
    });

    await expect(signInWith(t, storedSecret)).rejects.toMatchObject(
      phoneMessage(WRONG_PASSWORD_MESSAGE)
    );
  });

  it("tells the phone when the email has no account", async () => {
    const t = convexTest(schema, modules);

    await expect(signInWith(t, PASSWORD)).rejects.toMatchObject(
      phoneMessage(WRONG_PASSWORD_MESSAGE)
    );
  });

  it("tells the phone when a second account is refused", async () => {
    const t = convexTest(schema, modules);
    await signUp(t);

    await expect(
      t.action(api.auth.signIn, {
        provider: "password",
        params: {
          flow: "signUp",
          email: "other@example.com",
          name: "Bea",
          password: PASSWORD,
        },
      })
    ).rejects.toMatchObject(phoneMessage(ACCOUNT_TAKEN_MESSAGE));
  });
});
