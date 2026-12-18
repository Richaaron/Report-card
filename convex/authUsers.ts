import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { internalMutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { hasStaffRole, type StaffRole } from "./roles";
export { hasStaffRole } from "./roles";

export const rejectSelfSignup = internalMutation({
  args: { method: v.object({ name: v.literal("usernamePassword"), profile: v.object({}) }) },
  handler: async () => {
    throw new ConvexError("Staff accounts must be created by a school administrator.");
  },
});

export const validatePasswordSignIn = internalMutation({
  args: {
    method: v.object({ name: v.literal("usernamePassword"), profile: v.object({}) }),
    userId: v.id("users"),
  },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    if (!user?.isActive || user.role === "parent") {
      throw new ConvexError("This account is inactive or is not permitted to use password sign-in.");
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
    return { id: user._id, name: user.name, email: user.email, role: user.role, teacherRoles: user.teacherRoles, isActive: user.isActive };
  },
});

export async function requireStaffRole(ctx: MutationCtx | QueryCtx, roles: readonly StaffRole[]) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new ConvexError("Authentication is required.");
  const user = await ctx.db.get(userId);
  if (!user?.isActive || !roles.some((role) => hasStaffRole(user, role))) {
    throw new ConvexError("You do not have permission to perform this action.");
  }
  return user;
}
