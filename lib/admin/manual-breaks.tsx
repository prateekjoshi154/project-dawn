import { Fragment } from "react";

const prefix = "DAWN_BREAKS_V1:";
const marker = "\u2028";

export function decodeDisplayText(value: string) {
  if (!value.startsWith(prefix)) return value;
  try {
    const decoded: unknown = JSON.parse(value.slice(prefix.length));
    return typeof decoded === "string" ? decoded.replace(/\r\n?|\n/g, marker) : value;
  } catch {
    return value;
  }
}

export function encodeDisplayText(value: string) {
  const normalized = value.replace(/\r\n?|\u2028/g, "\n");
  return normalized.includes("\n") ? `${prefix}${JSON.stringify(normalized)}` : normalized;
}

export function editorDisplayText(value: string) {
  return value.replaceAll(marker, "\n");
}

export function renderDisplayText(value: string) {
  if (!value.includes(marker)) return value;
  return value.split(marker).map((line, index) => (
    <Fragment key={index}>{index > 0 ? <br /> : null}{line}</Fragment>
  ));
}
