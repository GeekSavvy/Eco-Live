// src/lib/mobilenet.ts
// Browser-side image classification. No API key, no network calls.
// Runs entirely in user's browser. ~1 MB model download once.

import * as mobilenet from "@tensorflow-models/mobilenet";
import "@tensorflow/tfjs";

let modelPromise: Promise<mobilenet.MobileNet> | null = null;

/** Lazy-load MobileNet v2 once. Returns the cached model on subsequent calls. */
export async function getMobileNet(): Promise<mobilenet.MobileNet> {
  if (!modelPromise) {
    console.log("[MobileNet] loading model…");
    modelPromise = mobilenet.load({ version: 2, alpha: 1.0 });
  }
  return modelPromise;
}

export type Prediction = { className: string; probability: number };

/** Top-3 predictions for an image element. */
export async function classifyWithMobileNet(
  imgEl: HTMLImageElement
): Promise<Prediction[]> {
  const model = await getMobileNet();
  // Top 3 so we can try multiple
  return await model.classify(imgEl, 3);
}

/**
 * Map ImageNet class name → one of our FOOTPRINTS keys.
 * Returns null if no confident mapping (caller should fall through to picker).
 */
export function mapMobileNetToFood(predictions: Prediction[]): string | null {
  // ImageNet class names contain useful tokens — we check substring overlap.
  const m: Array<[string, string]> = [
    // Fruits
    ["banana", "banana"],
    ["lemon", "lemon"],
    ["orange", "orange"],
    ["grapefruit", "orange"],
    ["apple", "apple"],
    ["strawberry", "apple"],        // close-enough, very high emission
    ["pineapple", "apple"],
    ["pomegranate", "apple"],
    // Veg
    ["broccoli", "broccoli"],
    ["cauliflower", "broccoli"],
    ["cucumber", "cucumber"],
    ["mushroom", "mushroom"],
    ["cabbage", "lettuce"],
    ["carrot", "carrot"],
    ["garlic", "garlic"],           // model rarely shows, but ok
    ["onion", "onion"],             // ok
    ["pepper", "tomato"],           // bell pepper → tomato (closest)
    ["corn", "corn"],
    ["pumpkin", "pumpkin"],
    ["squash", "pumpkin"],
    ["potato", "potato"],
    ["tomato", "tomato"],
    // Drinks
    ["espresso", "coffee"],
    ["coffee", "coffee"],
    ["water bottle", "water"],
    ["wine bottle", "wine"],
    ["beer bottle", "beer"],
    ["beer glass", "beer"],
    ["cocktail", "wine"],
    ["tea", "tea"],
    // Bakery
    ["french loaf", "bread"],
    ["bagel", "bread"],
    ["pretzel", "bread"],
    ["cake", "bread"],
    ["waffle", "bread"],
    ["pancake", "bread"],
    ["croissant", "bread"],
    ["sandwich", "bread"],
    ["burger", "beef"],
    ["cheeseburger", "beef"],
    ["hamburger", "beef"],
    ["hotdog", "sausage"],
    ["pizza", "bread"],
    ["burrito", "bread"],
    ["taco", "bread"],
    ["carbonara", "pasta"],
    ["spaghetti", "pasta"],
    ["pasta", "pasta"],
    ["noodle", "pasta"],
    ["ramen", "pasta"],
    // Sweets
    ["chocolate", "chocolate"],
    ["ice cream", "yogurt"],
    ["ice lolly", "yogurt"],
    ["trifle", "yogurt"],
    ["cheesecake", "cheese"],
    ["donut", "bread"],
    ["cookie", "bread"],
    ["biscuit", "bread"],
    ["muffin", "bread"],
    ["scone", "bread"],
    ["popcorn", "bread"],
    // Protein
    ["egg", "egg"],
    ["meat loaf", "beef"],
    ["chicken", "chicken"],
    ["fish", "fish"],
    ["shrimp", "shrimp"],
    ["lobster", "shrimp"],
    ["crab", "shrimp"],
  ];

  for (const p of predictions) {
    const cn = p.className.toLowerCase();
    for (const [needle, key] of m) {
      if (cn.includes(needle)) {
        // Require reasonable confidence unless it's a perfect name match
        if (p.probability > 0.05 || cn === needle) {
          console.log(
            `[MobileNet] "${p.className}" (${(p.probability * 100).toFixed(1)}%) → ${key}`
          );
          return key;
        }
      }
    }
  }
  return null;
}
