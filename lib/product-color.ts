const COLOR_SWATCH_FALLBACKS: Record<string, string> = {
  beige: "#d8c8aa",
  black: "#111111",
  blue: "#315b8f",
  brown: "#795548",
  cream: "#f3ead3",
  gray: "#777777",
  grey: "#777777",
  green: "#4f7048",
  navy: "#24344d",
  orange: "#d97932",
  pink: "#d98da5",
  purple: "#705186",
  red: "#a33a3a",
  white: "#f7f7f4",
  yellow: "#d7b62d",
};

export function normalizeProductColor(value: string | null | undefined) {
  return value?.trim().toLocaleLowerCase("en-IN") ?? "";
}

export function productColorSwatch(
  name: string,
  configuredSwatch: string | null,
) {
  if (configuredSwatch) return configuredSwatch;
  const normalized = normalizeProductColor(name);
  const matchedName = Object.keys(COLOR_SWATCH_FALLBACKS).find((candidate) =>
    normalized.split(/[^a-z]+/).includes(candidate),
  );
  return matchedName ? COLOR_SWATCH_FALLBACKS[matchedName] : normalized;
}
