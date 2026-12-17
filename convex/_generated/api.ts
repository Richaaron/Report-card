/* eslint-disable */
/**
 * Generated Convex API types. Run `npx convex codegen` after selecting a deployment.
 */
import type { ApiFromModules, FilterApi, FunctionReference } from "convex/server";
import { anyApi } from "convex/server";
import type * as parentPortal from "../parentPortal.js";
import type * as registration from "../registration.js";
import type * as results from "../results.js";
import type * as seedNerdc from "../seedNerdc.js";
import type * as setup from "../setup.js";
import type * as studentManagement from "../studentManagement.js";

type FullApi = ApiFromModules<{
  parentPortal: typeof parentPortal;
  registration: typeof registration;
  results: typeof results;
  seedNerdc: typeof seedNerdc;
  setup: typeof setup;
  studentManagement: typeof studentManagement;
}>;

export const api: FilterApi<FullApi, FunctionReference<any, "public">> = anyApi as any;
export const internal: FilterApi<FullApi, FunctionReference<any, "internal">> = anyApi as any;
