import * as SecureStore from "expo-secure-store";
import type { TokenStorage } from "@convex-dev/auth/react";

/**
 * Convex auth tokens are persisted in the device keychain so staff stay signed
 * in between app launches. React Native has no `localStorage`, so without this
 * the auth client falls back to an in-memory store that clears on exit.
 */
export const tokenStorage: TokenStorage = {
  getItem: SecureStore.getItemAsync,
  setItem: SecureStore.setItemAsync,
  removeItem: SecureStore.deleteItemAsync,
};
