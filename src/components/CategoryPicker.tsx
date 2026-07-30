"use client";
import { useState } from "react";
import { FOOTPRINTS, KEYWORDS, type Footprint } from "@/data/footprints";

const ICONS: Record<string, string> = {
  beef:"🥩", lamb:"🐏", pork:"🥓", chicken:"🍗", turkey:"🦃", duck:"🦆",
  bacon:"🥓", ham:"🍖", sausage:"🌭", fish:"🐟", tuna:"🐟", salmon:"🐟", shrimp:"🦐",
  milk:"🥛", yogurt:"🍦", butter:"🧈", cheese:"🧀", cream:"🥛", egg:"🥚",
  bread:"🍞", croissant:"🥐", bagel:"🥯", pancake:"🥞", waffle:"🧇", donut:"🍩",
  cake:"🎂", muffin:"🧁", cookie:"🍪", biscuit:"🍪", cracker:"🥨", pretzel:"🥨",
  chips:"🍟", popcorn:"🍿", chocolate:"🍫", candy:"🍬", gum:"🍬",
  "ice-cream":"🍦", granola:"🥣",
  pasta:"🍝", noodle:"🍜", ramen:"🍜", rice:"🍚", oats:"🥣", cereal:"🥣",
  quinoa:"🥗", couscous:"🥗", tortilla:"🌯", wrap:"🌯", pita:"🥙",
  potato:"🥔", tomato:"🍅", carrot:"🥕", broccoli:"🥦", lettuce:"🥬",
  spinach:"🥬", onion:"🧅", garlic:"🧄", pepper:"🫑", cucumber:"🥒", mushroom:"🍄",
  apple:"🍎", banana:"🍌", orange:"🍊", grape:"🍇", berry:"🫐",
  strawberry:"🍓", avocado:"🥑", lemon:"🍋", pear:"🍐", peach:"🍑",
  pineapple:"🍍", mango:"🥭",
  lentil:"🫘", chickpea:"🫘", bean:"🫘", tofu:"🍱", tempeh:"🍱",
  soy:"🫘", edamame:"🫛", hummus:"🥣",
  water:"💧", soda:"🥤", coke:"🥤", cola:"🥤", juice:"🧃", lemonade:"🍋",
  smoothie:"🥤", milkshake:"🥤",
  beer:"🍺", wine:"🍷", whiskey:"🥃", vodka:"🥃", rum:"🥃",
  tea:"🍵", coffee:"☕", espresso:"☕", kombucha:"🍵",
  "almond-milk":"🥛", "oat-milk":"🥛", "soy-milk":"🥛", "coconut-water":"🥥",
  sugar:"🧂", flour:"🌾", oil:"🫒", "olive-oil":"🫒", salt:"🧂",
  vinegar:"🍶", ketchup:"🍅", mayonnaise:"🥚", mustard:"🌭", "soy-sauce":"🍶",
  honey:"🍯", syrup:"🍯", jam:"🍯",
  pistachio:"🥜", "peanut-butter":"🥜", almonds:"🥜", cashew:"🥜",
  burger:"🍔", pizza:"🍕", sandwich:"🥪", "hot-dog":"🌭", fries:"🍟",
  soup:"🍲", stew:"🍲",
};

export function CategoryPicker({
  onPick,
  onClose,
  previewImage,
}: {
  onPick: (key: string, fp: Footprint) => void;
  onClose: () => void;
  previewImage?: string;
}) {
  const [q, setQ] = useState("");

  // Build match list: starts-with > substring, on label
  const all = Object.entries(FOOTPRINTS);
  const filtered = q.trim()
    ? all.filter(([k, fp]) =>
        (fp.label + " " + k).toLowerCase().includes(q.toLowerCase())
      )
    : all;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="max-w-md mx-auto bg-zinc-900 rounded-3xl p-4 pb-8 border border-zinc-700">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold text-white">🥗 Pick a food</h2>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-3xl leading-none w-9 h-9 rounded-full hover:bg-zinc-800"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {previewImage ? (
          <div className="mb-3">
            <img
              src={previewImage}
              alt=""
              className="w-full max-h-40 object-cover rounded-2xl border border-zinc-700"
            />
          </div>
        ) : null}

        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search (chips, milk, chicken…)"
          className="w-full mb-3 px-3 py-2 rounded-xl bg-zinc-800 text-white border border-zinc-700 focus:border-emerald-500 outline-none placeholder:text-zinc-500 text-sm"
        />

        <div className="grid grid-cols-4 gap-2">
          {filtered.map(([key, fp]) => (
            <button
              key={key}
              onClick={() => onPick(key, fp)}
              className="aspect-square bg-zinc-800 hover:bg-emerald-600 active:bg-emerald-700 rounded-2xl flex flex-col items-center justify-center p-1 text-white transition"
            >
              <span className="text-2xl leading-none">{ICONS[key] ?? "🍽️"}</span>
              <span className="text-[10px] mt-1 text-zinc-300 truncate w-full text-center px-1">
                {fp.label}
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-4 text-center text-zinc-400 py-8 text-sm">
              No matches. Try: chips, milk, beef…
            </div>
          )}
        </div>

        <p className="text-[10px] text-zinc-500 mt-3 text-center">
          Data: Poore &amp; Nemecek 2018 (Science)
        </p>
      </div>
    </div>
  );
}
