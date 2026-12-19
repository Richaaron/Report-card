/**
 * Set EXPO_PUBLIC_CONVEX_URL to your deployment URL to run against the live
 * backend. When it is empty the app runs in demo mode with sample data.
 */
export const CONVEX_URL = process.env.EXPO_PUBLIC_CONVEX_URL ?? "";

export const isConvexMode = CONVEX_URL.length > 0;
