import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupUsernamePassword } from "@convex-dev/auth/methods/username-password/server";
import { components, internal } from "./_generated/api";

const core = setupConvexAuth({
  component: components.auth,
  usersTable: "users",
});

export const { signOut, refreshSession, isAuthenticated } = core;

const usernamePassword = setupUsernamePassword(core, {
  component: components.authPassword,
  usernameComponent: components.authUsername,
}).attachUserCallbacks({
  createUser: internal.authUsers.rejectSelfSignup,
  onSignIn: internal.authUsers.validatePasswordSignIn,
});

export const signInWithEmailAndPassword = usernamePassword.signInWithUsernamePassword;
