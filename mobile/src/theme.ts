export const colors = {
  sand: "#f6ece0",
  surface: "#fffdf8",
  surfaceAlt: "#fbf3e8",
  ink: "#241c33",
  inkSoft: "#6a6280",
  line: "#ead9c6",
  lineStrong: "#e0cbb2",
  indigo: "#282150",
  indigoSoft: "#4a3f8f",
  clay: "#cf5b3c",
  clayDeep: "#b3452a",
  gold: "#e2a53a",
  green: "#3d7d61",
  white: "#ffffff",
  danger: "#c0483a",
} as const;

export const fonts = {
  regular: "Outfit_400Regular",
  medium: "Outfit_500Medium",
  semibold: "Outfit_600SemiBold",
  bold: "Outfit_700Bold",
  display: "Fraunces_600SemiBold",
  displayBold: "Fraunces_700Bold",
} as const;

export const radius = { sm: 12, md: 18, lg: 24, pill: 999 } as const;

export const shadow = {
  card: {
    shadowColor: "#3a2a1a",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
};
