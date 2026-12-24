import { convexAuth } from "@convex-dev/auth/server";

import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { ShowlogPassword } from "./lib/passwordProvider";
import { createOrUpdateShowlogUser } from "./lib/singleAccount";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [ShowlogPassword()],
  callbacks: {
    async createOrUpdateUser(ctx, args) {
      const name = args.profile.name;
      return await createOrUpdateShowlogUser(ctx as MutationCtx, {
        existingUserId: args.existingUserId as Id<"users"> | null,
        email: args.profile.email,
        name: typeof name === "string" ? name : undefined,
      });
    },
  },
});
