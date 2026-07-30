"use client";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import {
  Droplets,
  Leaf,
  Package,
  Sparkles,
  X,
} from "lucide-react";

import {
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { ResolvedItem } from "@/lib/open-food-facts";
import type { Footprint } from "@/data/footprints";

type FootprintCardItem = ResolvedItem & {
  fp: Footprint;
};

type FootprintCardProps = {
  item: FootprintCardItem;
  onClose: () => void;
  onScanNext: () => void;
};

export function FootprintCard({
  item,
  onClose,
  onScanNext,
}: FootprintCardProps) {
  const hasWeight =
    typeof item.weightG === "number" &&
    item.weightG > 0;

  const [unit, setUnit] = useState<
    "kg" | "pack"
  >(hasWeight ? "pack" : "kg");

  const factor = useMemo(() => {
    if (
      unit === "kg" ||
      !item.weightG
    ) {
      return 1;
    }

    return item.weightG / 1000;
  }, [unit, item.weightG]);

  const carbonPerKg =
    item.liveCo2PerKg ?? item.fp.co2;

  const waterPerKg = item.fp.water;

  const displayedCarbon = Number(
    (carbonPerKg * factor).toFixed(2)
  );

  const displayedWater = Math.round(
    waterPerKg * factor
  );

  const carbonGrade =
    calculateCarbonGrade(carbonPerKg);

  const waterGrade =
    calculateWaterGrade(waterPerKg);

  const packagingGrade =
    calculatePackagingGrade(item.fp.pkg);

  const sourceBadge =
    getSourceBadge(item.source);

  return (
    <AnimatePresence>
      <motion.div
        initial={{
          y: "100%",
        }}
        animate={{
          y: 0,
        }}
        exit={{
          y: "100%",
        }}
        transition={{
          type: "spring",
          damping: 30,
        }}
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl border-t border-zinc-700 bg-gradient-to-br from-zinc-900 to-zinc-950 shadow-2xl"
      >
        <div className="mx-auto max-w-2xl p-5">
          <div className="mb-4 flex items-start gap-3">
            {item.image && (
              <img
                src={item.image}
                alt={item.name}
                className="h-16 w-16 rounded-xl border border-zinc-700 object-cover"
              />
            )}

            <div className="min-w-0 flex-1">
              {item.brand && (
                <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                  {item.brand}
                </div>
              )}

              <h3 className="truncate text-xl font-semibold text-white">
                {item.name}
              </h3>

              <div
                className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] ${sourceBadge.className}`}
              >
                <Sparkles className="h-3 w-3" />

                {sourceBadge.text}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
              aria-label="Close footprint result"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {hasWeight && (
            <div className="mb-4 flex justify-center">
              <div className="flex gap-1 rounded-full bg-zinc-800 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setUnit("kg")}
                  className={`rounded-full px-3 py-1.5 transition ${
                    unit === "kg"
                      ? "bg-emerald-500 text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Per kg
                </button>

                <button
                  type="button"
                  onClick={() => setUnit("pack")}
                  className={`rounded-full px-3 py-1.5 transition ${
                    unit === "pack"
                      ? "bg-emerald-500 text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Per {formatWeight(item.weightG)} pack
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <ScoreTile
              icon={<Leaf className="h-4 w-4" />}
              label="CO₂"
              letter={carbonGrade.letter}
              className={carbonGrade.className}
              primary={`${displayedCarbon} kg`}
              secondary={
                unit === "kg"
                  ? "CO₂e per kg"
                  : "CO₂e for pack"
              }
            />

            <ScoreTile
              icon={
                <Droplets className="h-4 w-4" />
              }
              label="Water"
              letter={waterGrade.letter}
              className={waterGrade.className}
              primary={`${displayedWater} L`}
              secondary={
                unit === "kg"
                  ? "Water per kg"
                  : "Water for pack"
              }
            />

            <ScoreTile
              icon={
                <Package className="h-4 w-4" />
              }
              label="Pack"
              letter={packagingGrade.letter}
              className={
                packagingGrade.className
              }
              primary={
                item.packaging || "Mixed"
              }
              secondary="Packaging"
            />
          </div>

          <p className="mt-3 text-center text-[10px] leading-relaxed text-zinc-500">
            Results are estimates based on available
            product information and category averages.
            They are not audited product lifecycle
            assessments.
          </p>

          <button
            type="button"
            onClick={onScanNext}
            className="mt-4 w-full rounded-2xl bg-emerald-500 py-3 font-medium text-white transition hover:bg-emerald-600"
          >
            🔄 Scan next product
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

type ScoreTileProps = {
  icon: ReactNode;
  label: string;
  letter: string;
  className: string;
  primary: string;
  secondary: string;
};

function ScoreTile({
  icon,
  label,
  letter,
  className,
  primary,
  secondary,
}: ScoreTileProps) {
  return (
    <div
      className={`min-w-0 rounded-2xl p-3 ${className}`}
    >
      <div className="flex items-center justify-between gap-1 text-xs opacity-90">
        <span className="flex min-w-0 items-center gap-1">
          {icon}

          <span className="truncate">
            {label}
          </span>
        </span>

        <span className="font-bold">
          {letter}
        </span>
      </div>

      <div className="mt-1 truncate text-lg font-bold">
        {primary}
      </div>

      <div className="truncate text-[10px] opacity-75">
        {secondary}
      </div>
    </div>
  );
}

function calculateCarbonGrade(
  value: number
) {
  if (value < 1.5) {
    return {
      letter: "A",
      className:
        "bg-emerald-500/30 text-emerald-200",
    };
  }

  if (value < 4) {
    return {
      letter: "B",
      className:
        "bg-lime-500/30 text-lime-200",
    };
  }

  if (value < 10) {
    return {
      letter: "C",
      className:
        "bg-yellow-500/30 text-yellow-200",
    };
  }

  if (value < 25) {
    return {
      letter: "D",
      className:
        "bg-orange-500/30 text-orange-200",
    };
  }

  return {
    letter: "E",
    className:
      "bg-red-500/30 text-red-200",
  };
}

function calculateWaterGrade(
  value: number
) {
  if (value < 200) {
    return {
      letter: "A",
      className:
        "bg-sky-500/30 text-sky-200",
    };
  }

  if (value < 1000) {
    return {
      letter: "B",
      className:
        "bg-sky-400/30 text-sky-100",
    };
  }

  if (value < 5000) {
    return {
      letter: "C",
      className:
        "bg-indigo-500/30 text-indigo-200",
    };
  }

  if (value < 10000) {
    return {
      letter: "D",
      className:
        "bg-violet-500/30 text-violet-200",
    };
  }

  return {
    letter: "E",
    className:
      "bg-fuchsia-500/30 text-fuchsia-200",
  };
}

function calculatePackagingGrade(
  packagingScore: number
) {
  const letter =
    ["A", "B", "C", "D", "E"][
      Math.max(
        0,
        Math.min(4, packagingScore - 1)
      )
    ] ?? "C";

  const classNames: Record<
    string,
    string
  > = {
    A: "bg-emerald-500/30 text-emerald-200",
    B: "bg-lime-500/30 text-lime-200",
    C: "bg-amber-500/30 text-amber-200",
    D: "bg-orange-500/30 text-orange-200",
    E: "bg-red-500/30 text-red-200",
  };

  return {
    letter,
    className:
      classNames[letter] ??
      "bg-zinc-700 text-zinc-200",
  };
}

function getSourceBadge(
  source: ResolvedItem["source"]
) {
  if (
    source ===
    "open-food-facts-product"
  ) {
    return {
      text: "Product data · Open Food Facts",
      className:
        "border-emerald-500/40 bg-emerald-500/20 text-emerald-300",
    };
  }

  if (
    source ===
    "open-food-facts-ecoscore"
  ) {
    return {
      text: "Eco-score · Open Food Facts",
      className:
        "border-sky-500/40 bg-sky-500/20 text-sky-300",
    };
  }

  return {
    text: "Category average · Poore & Nemecek",
    className:
      "border-amber-500/40 bg-amber-500/20 text-amber-300",
  };
}

function formatWeight(
  weightG?: number
): string {
  if (!weightG) {
    return "";
  }

  if (weightG >= 1000) {
    const kilograms =
      weightG / 1000;

    return `${Number(
      kilograms.toFixed(2)
    )}kg`;
  }

  return `${Math.round(weightG)}g`;
}