export type SizeGuideRow = {
  size: string;
  chest: number;
  frontLength: number;
  shoulder: number;
};

export const oversizedTeeSizeGuide: SizeGuideRow[] = [
  { size: "S", chest: 40, frontLength: 27.5, shoulder: 19 },
  { size: "M", chest: 42, frontLength: 28.5, shoulder: 20 },
  { size: "L", chest: 44, frontLength: 29.5, shoulder: 21 },
  { size: "XL", chest: 46, frontLength: 30, shoulder: 22 },
  { size: "XXL", chest: 48, frontLength: 30.5, shoulder: 23 },
];

export function inchesToCentimeters(value: number) {
  return Number((value * 2.54).toFixed(1));
}

export function formatMeasurement(value: number) {
  return Number.isInteger(value) ? value.toFixed(1) : String(value);
}
