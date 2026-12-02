/**
 * Design tokens (ADR-0020). Every style of the app takes its values from
 * here, so the look changes in one place. The direction is transit
 * signage: white panels, black ink, one violet accent, and a colour per
 * transport mode.
 */

export const color = {
  /** Text and strong lines. */
  ink: "#111318",
  /** Secondary text: operators, cities, hints. */
  inkMuted: "#5b6170",
  /** Placeholders and disabled text. */
  inkFaint: "#8a909c",
  /** Panels. */
  paper: "#ffffff",
  /** Hovered or highlighted rows. */
  paperAlt: "#f3f4f7",
  /** Hairlines between rows. */
  line: "#e3e5ea",
  /** The Spook violet: brand, focus, selection. */
  accent: "#6d28d9",
  accentSoft: "#ede7fb",
  danger: "#c8102e",
  ok: "#15803d",
  warning: "#b45309",
  /** Text and lights on the black band of the panel. */
  onInk: "#ffffff",
  onInkMuted: "#b4b8c2",
  okBright: "#34d399",
  warningBright: "#fbbf24",
  dangerBright: "#f87171",
} as const;

/**
 * One colour per mode, as on station signs: blue metro, red tram, yellow
 * bus, black train. `text` keeps the label readable on the chip.
 */
export const modeColor: Record<string, { background: string; text: string }> = {
  SUBWAY: { background: "#0b5cad", text: "#ffffff" },
  TRAM: { background: "#c8102e", text: "#ffffff" },
  BUS: { background: "#f5b800", text: color.ink },
  RAIL: { background: color.ink, text: "#ffffff" },
};

export const otherMode = { background: "#6b7280", text: "#ffffff" };

/** Spacing scale, in points. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
} as const;

/** Overpass, after the lettering of road and transit signs. */
export const font = {
  regular: "Overpass_400Regular",
  semibold: "Overpass_600SemiBold",
  extrabold: "Overpass_800ExtraBold",
} as const;

export const text = {
  wordmark: { fontFamily: font.extrabold, fontSize: 22, letterSpacing: -0.4 },
  input: { fontFamily: font.semibold, fontSize: 20 },
  title: { fontFamily: font.semibold, fontSize: 16, lineHeight: 20 },
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
  /** Mode chips and operator names, in capitals. */
  label: {
    fontFamily: font.extrabold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
} as const;

/** Panels float over the map. */
export const elevation = {
  panel: {
    shadowColor: "#0b0d12",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
} as const;
