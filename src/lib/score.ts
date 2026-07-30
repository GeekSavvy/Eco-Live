import type { Footprint } from "@/data/footprints";
export type Grade = "A"|"B"|"C"|"D"|"E";

export function gradeCO2(v: number): Grade {
  if (v <= 2) return "A";
  if (v <= 6) return "B";
  if (v <= 15) return "C";
  if (v <= 40) return "D";
  return "E";
}
export function gradeWater(v: number): Grade {
  if (v <= 500) return "A";
  if (v <= 3000) return "B";
  if (v <= 8000) return "C";
  if (v <= 15000) return "D";
  return "E";
}
export function gradePkg(v: number): Grade {
  if (v <= 2) return "A";
  if (v === 3) return "C";
  return "E";
}
export const gradeColor: Record<Grade,string> = {
  A: "bg-emerald-500 text-white",
  B: "bg-lime-500 text-white",
  C: "bg-yellow-400 text-black",
  D: "bg-orange-500 text-white",
  E: "bg-red-500 text-white",
};
export function kmEquivalent(co2: number, kg = 0.25) {
  const total = co2 * kg;
  return Math.round(total / 0.18);
}
