import { gradeColor } from "@/lib/score";
export function ScoreBadge({ label, value, unit, grade }: { label: string; value: number; unit: string; grade: "A"|"B"|"C"|"D"|"E" }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-2xl px-3 py-2 ${gradeColor[grade]} shadow`}>
      <span className="text-[10px] uppercase tracking-wider opacity-90">{label}</span>
      <span className="text-lg font-bold leading-none">{grade}</span>
      <span className="text-[11px] opacity-90">{value.toFixed(value < 10 ? 2 : 1)} {unit}</span>
    </div>
  );
}
