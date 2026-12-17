import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { internalMutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { env } from "./_generated/server";
import { vGoogleProfile } from "@convex-dev/auth/methods/google/server";

const googleMethod = v.object({
  name: v.literal("google"),
  profile: vGoogleProfile,
});

export const createUserGoogle = internalMutation({
  args: { method: googleMethod },
  handler: async (ctx, { method }) => {
    const profile = method.profile;
    if (!profile.email || !profile.emailVerified) {
      throw new ConvexError("Sign in with a Google account that has a verified email address.");
    }
    const email = profile.email.trim().toLowerCase();
    const existing = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).unique();
    if (existing) {
      if (!existing.isActive) throw new ConvexError("This account has been deactivated by the school administrator.");
      return existing._id;
    }
    if (email !== env.INITIAL_ADMIN_EMAIL.trim().toLowerCase()) {
      throw new ConvexError("This email is not provisioned for school staff. Contact the administrator.");
    }
    return await ctx.db.insert("users", {
      name: profile.name?.trim() || email,
      email,
      role: "admin",
      isActive: true,
    });
  },
});

export const validateGoogleSignIn = internalMutation({
  args: {
    method: googleMethod,
    userId: v.id("users"),
  },
  returns: v.null(),
  handler: async (ctx, { method, userId }) => {
    const profile = method.profile;
    const user = await ctx.db.get(userId);
    if (!profile.emailVerified || !profile.email || !user?.isActive || user.email !== profile.email.trim().toLowerCase()) {
      throw new ConvexError("This account is not authorized to sign in.");
    }
    return null;
  },
});

export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (!user) return null;
    return { id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive };
  },
});

export async function requireStaffRole(ctx: MutationCtx | QueryCtx, roles: readonly ("admin" | "subject_teacher" | "form_teacher" | "parent")[]) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new ConvexError("Authentication is required.");
  const user = await ctx.db.get(userId);
  if (!user?.isActive || !roles.includes(user.role)) {
    throw new ConvexError("You do not have permission to perform this action.");
  }
  return user;
}
