import * as Crypto from "expo-crypto";

/**
 * React Native has no `crypto.getRandomValues`, which the Convex auth client
 * expects. Expo Go ships `expo-crypto`, so bridge it here.
 */
export function installCryptoPolyfill() {
  const target = globalThis as unknown as { crypto?: { getRandomValues?: (array: Uint8Array) => Uint8Array } };
  try {
    if (!target.crypto) target.crypto = {};
    if (typeof target.crypto.getRandomValues !== "function") {
      target.crypto.getRandomValues = (array: Uint8Array) => Crypto.getRandomValues(array);
    }
  } catch {
    // Read-only global; nothing to do.
  }
}
