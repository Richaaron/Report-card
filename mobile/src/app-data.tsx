import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useQuery } from "convex/react";
import { api, type AdminSetupData, type CurrentUser, type SchoolSettings } from "./convexApi";

export type AppData = {
  mode: "demo" | "live";
  user: CurrentUser | null;
  schoolName: string;
  settings: SchoolSettings;
  setup: AdminSetupData | undefined;
};

const demoValue: AppData = {
  mode: "demo",
  user: null,
  schoolName: "Greenfield Academy · Lagos",
  settings: null,
  setup: undefined,
};

const AppDataContext = createContext<AppData>(demoValue);

export function useAppData() {
  return useContext(AppDataContext);
}

/** Provided when `EXPO_PUBLIC_CONVEX_URL` is unset: the app runs on sample data. */
export function AppDataDemoProvider({ children }: { children: ReactNode }) {
  return <AppDataContext.Provider value={demoValue}>{children}</AppDataContext.Provider>;
}

/** Provided once signed in: subscribes to the live school profile and setup data. */
export function AppDataLiveProvider({ user, children }: { user: CurrentUser; children: ReactNode }) {
  const isAdmin = user.role === "admin";
  const settings = useQuery(api.setup.getSchoolSettings, isAdmin ? {} : "skip") as SchoolSettings | undefined;
  const setup = useQuery(api.setup.getAdminSetupData, isAdmin ? {} : "skip") as AdminSetupData | undefined;

  const value = useMemo<AppData>(
    () => ({
      mode: "live",
      user,
      schoolName: settings?.schoolName ?? "Greenfield Academy",
      settings: settings ?? null,
      setup,
    }),
    [user, settings, setup],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}
