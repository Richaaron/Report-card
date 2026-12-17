import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupGoogle } from "@convex-dev/auth/methods/google/server";
import { components, internal } from "./_generated/api";

const core = setupConvexAuth({
  component: components.auth,
  usersTable: "users",
});

export const { signOut, refreshSession, isAuthenticated } = core;

const google = setupGoogle(core, {
  component: components.authGoogle,
  allowedRedirectOrigins: ["http://localhost:5173"],
}).attachUserCallbacks({
  createUser: internal.authUsers.createUserGoogle,
  onSignIn: internal.authUsers.validateGoogleSignIn,
});

export const { startSignInWithGoogle, completeSignInWithGoogle } = google;
