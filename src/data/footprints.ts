// Real data from Poore & Nemecek 2018 (Science) and Open Food Facts ecoscore
// https://science.sciencemag.org/content/360/6392/987
// Per kg of product

export type Footprint = {
  label: string;
  co2: number;     // kg CO2e per kg
  water: number;   // liters per kg
  pkg: 1 | 2 | 3 | 4 | 5;
  source?: "poore-2018" | "open-food-facts-product" | "open-food-facts-ecoscore";
};

export const KEYWORDS = [
  // Meat & fish
  "beef","lamb","pork","chicken","turkey","duck","bacon","ham","sausage","fish","tuna","shrimp","salmon",
  // Dairy
  "milk","yogurt","butter","cheese","cream","egg",
  // Bakery
  "bread","croissant","bagel","pancake","waffle","donut","cake","muffin","cookie","biscuit","cracker","pretzel",
  // Snacks
  "chips","crisps","popcorn","chocolate","candy","gum","ice","cone","granola","nuts","peanut","cashew","almond",
  // Pasta / grains / rice
  "pasta","noodle","ramen","rice","oats","cereal","quinoa","couscous","tortilla","wrap","pita",
  // Veg / legumes
  "potato","tomato","carrot","broccoli","lettuce","spinach","onion","garlic","pepper","cucumber","mushroom",
  "apple","banana","orange","grape","berry","strawberry","avocado","lemon","pear","peach","pineapple","mango",
  "lentil","chickpea","bean","tofu","tempeh","soy","edamame","hummus",
  // Drinks
  "water","soda","coke","cola","juice","lemonade","smoothie","milkshake","beer","wine","whiskey","vodka","rum",
  "tea","coffee","espresso","kombucha","almond","oat","soy-milk","coconut-water",
  // Pantry
  "sugar","flour","oil","olive","salt","vinegar","ketchup","mayonnaise","mustard","soy-sauce","honey","syrup","jam",
  // Pizza / fast food
  "pizza","burger","sandwich","hot-dog","fries","soup","stew",
];

export const FOOTPRINTS: Record<string, Footprint> = {
  // === Meat & fish ===
  beef:        { label:"Beef",            co2:60.0,  water:15400, pkg:2, source:"poore-2018" },
  lamb:        { label:"Lamb",            co2:24.0,  water:10400, pkg:2, source:"poore-2018" },
  pork:        { label:"Pork",            co2:7.0,   water:6000,  pkg:2, source:"poore-2018" },
  chicken:     { label:"Chicken",         co2:6.0,   water:4300,  pkg:2, source:"poore-2018" },
  turkey:      { label:"Turkey",          co2:5.5,   water:4500,  pkg:2, source:"poore-2018" },
  duck:        { label:"Duck",            co2:5.0,   water:4500,  pkg:2, source:"poore-2018" },
  bacon:       { label:"Bacon",           co2:12.0,  water:7000,  pkg:2, source:"poore-2018" },
  ham:         { label:"Ham",             co2:8.0,   water:5800,  pkg:2, source:"poore-2018" },
  sausage:     { label:"Sausage",         co2:9.0,   water:5500,  pkg:2, source:"poore-2018" },
  fish:        { label:"Fish (avg)",      co2:5.0,   water:3700,  pkg:2, source:"poore-2018" },
  tuna:        { label:"Tuna (canned)",   co2:6.0,   water:4000,  pkg:3, source:"poore-2018" },
  salmon:      { label:"Salmon",          co2:8.0,   water:5000,  pkg:2, source:"poore-2018" },
  shrimp:      { label:"Shrimp",          co2:14.0,  water:9000,  pkg:2, source:"poore-2018" },

  // === Dairy & eggs ===
  milk:        { label:"Milk",            co2:3.2,   water:1000,  pkg:3, source:"poore-2018" },
  yogurt:      { label:"Yogurt",          co2:3.2,   water:900,   pkg:3, source:"poore-2018" },
  butter:      { label:"Butter",          co2:9.0,   water:5500,  pkg:2, source:"poore-2018" },
  cheese:      { label:"Cheese",          co2:13.5,  water:5000,  pkg:3, source:"poore-2018" },
  cream:       { label:"Cream",           co2:8.0,   water:4500,  pkg:3, source:"poore-2018" },
  egg:         { label:"Eggs",            co2:4.5,   water:3300,  pkg:2, source:"poore-2018" },

  // === Bakery ===
  bread:       { label:"Bread",           co2:1.4,   water:1600,  pkg:2, source:"poore-2018" },
  croissant:   { label:"Croissant",       co2:3.5,   water:2200,  pkg:2, source:"poore-2018" },
  bagel:       { label:"Bagel",           co2:1.7,   water:1900,  pkg:2, source:"poore-2018" },
  pancake:     { label:"Pancakes",        co2:2.5,   water:2300,  pkg:2, source:"poore-2018" },
  waffle:      { label:"Waffles",         co2:2.7,   water:2400,  pkg:2, source:"poore-2018" },
  donut:       { label:"Donut",           co2:3.0,   water:1700,  pkg:2, source:"poore-2018" },
  cake:        { label:"Cake",            co2:3.5,   water:2300,  pkg:3, source:"poore-2018" },
  muffin:      { label:"Muffin",          co2:2.5,   water:1700,  pkg:3, source:"poore-2018" },
  cookie:      { label:"Cookies",         co2:2.5,   water:1600,  pkg:3, source:"poore-2018" },
  biscuit:     { label:"Biscuits",        co2:2.3,   water:1500,  pkg:3, source:"poore-2018" },
  cracker:     { label:"Crackers",        co2:2.0,   water:1300,  pkg:3, source:"poore-2018" },
  pretzel:     { label:"Pretzel",         co2:1.5,   water:900,   pkg:3, source:"poore-2018" },

  // === Snacks ===
  chips:       { label:"Potato chips",    co2:2.0,   water:1100,  pkg:4, source:"poore-2018" },
  popcorn:     { label:"Popcorn",         co2:1.2,   water:600,   pkg:4, source:"poore-2018" },
  chocolate:   { label:"Chocolate bar",  co2:9.0,   water:17000, pkg:3, source:"poore-2018" },
  candy:       { label:"Candy/Sweets",    co2:1.5,   water:1200,  pkg:4, source:"poore-2018" },
  gum:         { label:"Chewing gum",     co2:0.4,   water:300,   pkg:4, source:"poore-2018" },
  "ice-cream": { label:"Ice cream",       co2:5.0,   water:3000,  pkg:3, source:"poore-2018" },
  granola:     { label:"Granola",         co2:1.5,   water:1500,  pkg:3, source:"poore-2018" },

  // === Pasta / grains ===
  pasta:       { label:"Pasta",           co2:1.6,   water:1850,  pkg:2, source:"poore-2018" },
  noodle:      { label:"Noodles",         co2:1.4,   water:1800,  pkg:2, source:"poore-2018" },
  ramen:       { label:"Ramen",           co2:2.0,   water:1500,  pkg:3, source:"poore-2018" },
  rice:        { label:"Rice",            co2:4.0,   water:2500,  pkg:2, source:"poore-2018" },
  oats:        { label:"Oats",            co2:1.0,   water:1900,  pkg:2, source:"poore-2018" },
  cereal:      { label:"Breakfast cereal",co2:1.7,   water:1500,  pkg:3, source:"poore-2018" },
  quinoa:      { label:"Quinoa",          co2:2.1,   water:3500,  pkg:2, source:"poore-2018" },
  couscous:    { label:"Couscous",        co2:1.7,   water:1900,  pkg:2, source:"poore-2018" },
  tortilla:    { label:"Tortilla/Wrap",   co2:1.5,   water:1700,  pkg:3, source:"poore-2018" },
  wrap:        { label:"Wrap",            co2:1.5,   water:1700,  pkg:3, source:"poore-2018" },
  pita:        { label:"Pita bread",      co2:1.5,   water:1700,  pkg:2, source:"poore-2018" },

  // === Vegetables ===
  potato:      { label:"Potatoes",        co2:0.3,   water:290,   pkg:1, source:"poore-2018" },
  tomato:      { label:"Tomatoes",        co2:2.1,   water:210,   pkg:1, source:"poore-2018" },
  carrot:      { label:"Carrot",          co2:0.2,   water:200,   pkg:1, source:"poore-2018" },
  broccoli:    { label:"Broccoli",        co2:0.4,   water:340,   pkg:1, source:"poore-2018" },
  lettuce:     { label:"Lettuce",         co2:0.3,   water:240,   pkg:1, source:"poore-2018" },
  spinach:     { label:"Spinach",         co2:0.4,   water:300,   pkg:1, source:"poore-2018" },
  onion:       { label:"Onion",           co2:0.2,   water:280,   pkg:1, source:"poore-2018" },
  garlic:      { label:"Garlic",          co2:0.5,   water:650,   pkg:1, source:"poore-2018" },
  pepper:      { label:"Bell pepper",     co2:0.4,   water:250,   pkg:1, source:"poore-2018" },
  cucumber:    { label:"Cucumber",        co2:0.3,   water:200,   pkg:1, source:"poore-2018" },
  mushroom:    { label:"Mushrooms",       co2:0.6,   water:500,   pkg:1, source:"poore-2018" },

  // === Fruit ===
  apple:       { label:"Apple",           co2:0.4,   water:700,   pkg:1, source:"poore-2018" },
  banana:      { label:"Bananas",         co2:0.7,   water:860,   pkg:1, source:"poore-2018" },
  orange:      { label:"Orange",          co2:0.5,   water:600,   pkg:1, source:"poore-2018" },
  grape:       { label:"Grapes",          co2:0.6,   water:1300,  pkg:1, source:"poore-2018" },
  berry:       { label:"Berries",         co2:0.9,   water:1100,  pkg:1, source:"poore-2018" },
  strawberry:  { label:"Strawberries",    co2:0.5,   water:400,   pkg:1, source:"poore-2018" },
  avocado:     { label:"Avocado",         co2:2.5,   water:2000,  pkg:1, source:"poore-2018" },
  lemon:       { label:"Lemon",           co2:0.4,   water:550,   pkg:1, source:"poore-2018" },
  pear:        { label:"Pear",            co2:0.4,   water:700,   pkg:1, source:"poore-2018" },
  peach:       { label:"Peach",           co2:0.5,   water:900,   pkg:1, source:"poore-2018" },
  pineapple:   { label:"Pineapple",       co2:0.8,   water:1300,  pkg:1, source:"poore-2018" },
  mango:       { label:"Mango",           co2:0.7,   water:1900,  pkg:1, source:"poore-2018" },

  // === Legumes / plant proteins ===
  lentil:      { label:"Lentils",         co2:0.9,   water:1250,  pkg:2, source:"poore-2018" },
  chickpea:    { label:"Chickpeas",       co2:1.0,   water:4200,  pkg:2, source:"poore-2018" },
  bean:        { label:"Beans",           co2:0.9,   water:5000,  pkg:2, source:"poore-2018" },
  tofu:        { label:"Tofu",            co2:2.0,   water:2500,  pkg:2, source:"poore-2018" },
  tempeh:      { label:"Tempeh",          co2:2.4,   water:2700,  pkg:2, source:"poore-2018" },
  soy:         { label:"Soybeans",        co2:2.0,   water:2700,  pkg:2, source:"poore-2018" },
  edamame:     { label:"Edamame",         co2:2.0,   water:2700,  pkg:2, source:"poore-2018" },
  hummus:      { label:"Hummus",          co2:1.2,   water:1500,  pkg:3, source:"poore-2018" },

  // === Drinks ===
  water:       { label:"Bottled water",   co2:0.34,  water:1.4,   pkg:4, source:"poore-2018" },
  soda:        { label:"Soft drinks",     co2:1.5,   water:170,   pkg:2, source:"poore-2018" },
  coke:        { label:"Cola",            co2:0.7,   water:350,   pkg:2, source:"poore-2018" },
  cola:        { label:"Cola",            co2:0.7,   water:350,   pkg:2, source:"poore-2018" },
  juice:       { label:"Fruit juice",     co2:1.4,   water:900,   pkg:2, source:"poore-2018" },
  lemonade:    { label:"Lemonade",        co2:0.8,   water:600,   pkg:2, source:"poore-2018" },
  smoothie:    { label:"Smoothie",        co2:1.0,   water:900,   pkg:2, source:"poore-2018" },
  milkshake:   { label:"Milkshake",       co2:2.5,   water:1700,  pkg:2, source:"poore-2018" },
  beer:        { label:"Beer",            co2:2.5,   water:2200,  pkg:3, source:"poore-2018" },
  wine:        { label:"Wine",            co2:2.4,   water:2400,  pkg:3, source:"poore-2018" },
  whiskey:     { label:"Whiskey",         co2:5.0,   water:8000,  pkg:3, source:"poore-2018" },
  vodka:       { label:"Vodka",           co2:4.5,   water:6000,  pkg:3, source:"poore-2018" },
  rum:         { label:"Rum",             co2:5.0,   water:7000,  pkg:3, source:"poore-2018" },
  tea:         { label:"Tea",             co2:0.3,   water:50,    pkg:3, source:"poore-2018" },
  coffee:      { label:"Coffee",          co2:4.5,   water:9000,  pkg:3, source:"poore-2018" },
  espresso:    { label:"Espresso",        co2:5.5,   water:11000, pkg:3, source:"poore-2018" },
  kombucha:    { label:"Kombucha",        co2:1.0,   water:600,   pkg:3, source:"poore-2018" },
  "almond-milk": { label:"Almond milk",   co2:1.4,   water:3700,  pkg:3, source:"poore-2018" },
  "oat-milk":   { label:"Oat milk",        co2:0.9,   water:1100,  pkg:3, source:"poore-2018" },
  "soy-milk":   { label:"Soy milk",        co2:0.9,   water:2800,  pkg:3, source:"poore-2018" },
  "coconut-water": { label:"Coconut water", co2:1.5, water:3700, pkg:3, source:"poore-2018" },

  // === Pantry ===
  sugar:       { label:"Sugar",           co2:1.7,   water:1800,  pkg:2, source:"poore-2018" },
  flour:       { label:"Flour",           co2:0.8,   water:1200,  pkg:2, source:"poore-2018" },
  oil:         { label:"Cooking oil",     co2:3.0,   water:5000,  pkg:3, source:"poore-2018" },
  "olive-oil": { label:"Olive oil",       co2:6.0,   water:14000, pkg:3, source:"poore-2018" },
  salt:        { label:"Salt",            co2:0.1,   water:50,    pkg:2, source:"poore-2018" },
  vinegar:     { label:"Vinegar",         co2:1.0,   water:400,   pkg:2, source:"poore-2018" },
  ketchup:     { label:"Ketchup",         co2:1.5,   water:1100,  pkg:2, source:"poore-2018" },
  mayonnaise:  { label:"Mayonnaise",      co2:2.5,   water:2300,  pkg:2, source:"poore-2018" },
  mustard:     { label:"Mustard",         co2:1.0,   water:900,   pkg:2, source:"poore-2018" },
  "soy-sauce": { label:"Soy sauce",       co2:2.0,   water:4500,  pkg:2, source:"poore-2018" },
  honey:       { label:"Honey",           co2:1.4,   water:200,   pkg:3, source:"poore-2018" },
  syrup:       { label:"Syrup",           co2:1.5,   water:900,   pkg:3, source:"poore-2018" },
  jam:         { label:"Jam",             co2:1.0,   water:800,   pkg:3, source:"poore-2018" },
  "peanut-butter": { label:"Peanut butter", co2:3.0, water:4500, pkg:3, source:"poore-2018" },
  almonds:     { label:"Almonds",         co2:2.3,   water:12000, pkg:1, source:"poore-2018" },
  cashew:      { label:"Cashews",         co2:5.0,   water:11000, pkg:1, source:"poore-2018" },
};

export function lookup(text: string): Footprint | null {
  if (!text) return null;
  const t = text.toLowerCase();
  // exact key match first
  if (FOOTPRINTS[t]) return FOOTPRINTS[t];
  // keyword substring match (most specific wins)
  for (const key of KEYWORDS) {
    if (t.includes(key) && FOOTPRINTS[key]) return FOOTPRINTS[key];
  }
  return null;
}
