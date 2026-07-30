import {
  FOOTPRINTS,
  lookup,
  type Footprint,
} from "@/data/footprints";

export type ProductSource =
  | "open-food-facts-product"
  | "open-food-facts-ecoscore"
  | "poore-2018";

export type OFFProduct = {
  code?: string;

  product_name?: string;
  product_name_en?: string;

  generic_name?: string;
  generic_name_en?: string;

  brands?: string;
  quantity?: string;
  serving_size?: string;

  image_front_url?: string;
  image_front_small_url?: string;
  image_url?: string;

  categories?: string;
  categories_tags?: string[];

  food_groups?: string;
  food_groups_tags?: string[];

  packaging?: string;
  packaging_tags?: string[];

  ingredients_text?: string;
  ingredients_text_en?: string;

  ecoscore_grade?: string;

  ecoscore_data?: {
    agribalyse?: {
      co2_total?: number;
      co2_packaging?: number;
    };
  };
};

export type ResolvedItem = {
  barcode: string;
  name: string;

  brand?: string;
  image?: string;

  weightG?: number;

  ecoGrade?:
    | "a"
    | "b"
    | "c"
    | "d"
    | "e";

  packaging?: string;

  liveCo2PerKg?: number;

  categoryFp?: Footprint;

  source: ProductSource;
};

type ProductApiResponse = {
  found: boolean;
  barcode?: string;
  error?: string;
  product?: OFFProduct;
};

export class ProductLookupError extends Error {
  barcode?: string;
  code:
    | "INVALID_BARCODE"
    | "NOT_FOUND"
    | "NETWORK_ERROR"
    | "UNKNOWN_ERROR";

  constructor(
    message: string,
    code: ProductLookupError["code"],
    barcode?: string
  ) {
    super(message);

    this.name = "ProductLookupError";
    this.code = code;
    this.barcode = barcode;
  }
}

function normalizeBarcode(value: string): string {
  return value.replace(/\D/g, "").trim();
}

function isSupportedBarcode(
  barcode: string
): boolean {
  return [8, 12, 13, 14].includes(
    barcode.length
  );
}

function removeLanguagePrefix(
  value: string
): string {
  /*
   * Converts:
   * en:milk
   * de:milch
   * fr:chocolats
   *
   * into readable matching text.
   */
  return value.replace(
    /^[a-z]{2,3}:/i,
    ""
  );
}

function buildMatchingText(
  product: OFFProduct
): string {
  const categoryTags =
    product.categories_tags
      ?.map(removeLanguagePrefix)
      .join(" ") ?? "";

  const foodGroupTags =
    product.food_groups_tags
      ?.map(removeLanguagePrefix)
      .join(" ") ?? "";

  return [
    product.product_name,
    product.product_name_en,

    product.generic_name,
    product.generic_name_en,

    product.categories,
    categoryTags,

    product.food_groups,
    foodGroupTags,

    product.ingredients_text,
    product.ingredients_text_en,

    product.brands,
  ]
    .filter(
      (
        value
      ): value is string =>
        typeof value === "string" &&
        value.trim().length > 0
    )
    .join(" ")
    .toLowerCase()
    .replace(/[_,:;/()[\]-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findFootprintByAliases(
  text: string
): Footprint | undefined {
  /*
   * Open Food Facts often returns plurals,
   * translated category names or category tags.
   */
  const aliases: Array<{
    words: string[];
    key: string;
  }> = [
    {
      words: [
        "carbonated drinks",
        "soft drink",
        "soft drinks",
        "sodas",
      ],
      key: "soda",
    },
    {
      words: [
        "cola",
        "coca cola",
        "coca-cola",
      ],
      key: "cola",
    },
    {
      words: [
        "potato crisps",
        "potato chips",
        "crisps",
      ],
      key: "chips",
    },
    {
      words: [
        "chocolates",
        "chocolate bar",
        "milk chocolate",
        "dark chocolate",
      ],
      key: "chocolate",
    },
    {
      words: [
        "ice creams",
        "frozen desserts",
      ],
      key: "ice-cream",
    },
    {
      words: [
        "breakfast cereals",
        "cereals",
        "muesli",
      ],
      key: "cereal",
    },
    {
      words: [
        "biscuits",
        "cookies",
      ],
      key: "biscuit",
    },
    {
      words: [
        "pastas",
        "pasta dishes",
      ],
      key: "pasta",
    },
    {
      words: [
        "instant noodles",
        "noodles",
      ],
      key: "noodle",
    },
    {
      words: [
        "white rice",
        "brown rice",
        "rices",
      ],
      key: "rice",
    },
    {
      words: [
        "cow milk",
        "dairy milk",
        "milks",
      ],
      key: "milk",
    },
    {
      words: [
        "yoghurts",
        "yogurts",
        "yoghurt",
      ],
      key: "yogurt",
    },
    {
      words: [
        "cheeses",
        "hard cheese",
        "soft cheese",
      ],
      key: "cheese",
    },
    {
      words: [
        "hen eggs",
        "chicken eggs",
        "eggs",
      ],
      key: "egg",
    },
    {
      words: [
        "breads",
        "sandwich bread",
        "wholemeal bread",
      ],
      key: "bread",
    },
    {
      words: [
        "fruit juices",
        "fruit juice",
      ],
      key: "juice",
    },
    {
      words: [
        "ground coffee",
        "coffee beans",
        "instant coffee",
      ],
      key: "coffee",
    },
    {
      words: [
        "black tea",
        "green tea",
        "herbal tea",
      ],
      key: "tea",
    },
    {
      words: [
        "olive oils",
        "extra virgin olive oil",
      ],
      key: "olive-oil",
    },
    {
      words: [
        "peanut butter",
        "peanut spread",
      ],
      key: "peanut-butter",
    },
    {
      words: [
        "oat drink",
        "oat beverage",
        "oat milk",
      ],
      key: "oat-milk",
    },
    {
      words: [
        "soy drink",
        "soya drink",
        "soy milk",
        "soya milk",
      ],
      key: "soy-milk",
    },
    {
      words: [
        "almond drink",
        "almond beverage",
        "almond milk",
      ],
      key: "almond-milk",
    },
    {
      words: [
        "tomatoes",
      ],
      key: "tomato",
    },
    {
      words: [
        "potatoes",
      ],
      key: "potato",
    },
    {
      words: [
        "bananas",
      ],
      key: "banana",
    },
    {
      words: [
        "apples",
      ],
      key: "apple",
    },
    {
      words: [
        "oranges",
      ],
      key: "orange",
    },
    {
      words: [
        "strawberries",
      ],
      key: "strawberry",
    },
    {
      words: [
        "chickpeas",
      ],
      key: "chickpea",
    },
    {
      words: [
        "lentils",
      ],
      key: "lentil",
    },
    {
      words: [
        "kidney beans",
        "white beans",
        "black beans",
        "beans",
      ],
      key: "bean",
    },
  ];

  for (const alias of aliases) {
    const matched =
      alias.words.some((word) =>
        text.includes(word)
      );

    if (
      matched &&
      FOOTPRINTS[alias.key]
    ) {
      return FOOTPRINTS[alias.key];
    }
  }

  return undefined;
}

function findCategoryFootprint(
  product: OFFProduct
): Footprint | undefined {
  const matchingText =
    buildMatchingText(product);

  const aliasMatch =
    findFootprintByAliases(matchingText);

  if (aliasMatch) {
    return aliasMatch;
  }

  return lookup(matchingText) ?? undefined;
}

function normalizeEcoGrade(
  value?: string
): ResolvedItem["ecoGrade"] {
  const grade =
    value?.trim().toLowerCase();

  if (
    grade === "a" ||
    grade === "b" ||
    grade === "c" ||
    grade === "d" ||
    grade === "e"
  ) {
    return grade;
  }

  return undefined;
}

function getProductName(
  product: OFFProduct
): string {
  return (
    product.product_name_en?.trim() ||
    product.product_name?.trim() ||
    product.generic_name_en?.trim() ||
    product.generic_name?.trim() ||
    "Unnamed grocery product"
  );
}

function getProductImage(
  product: OFFProduct
): string | undefined {
  return (
    product.image_front_url ||
    product.image_url ||
    product.image_front_small_url
  );
}

function getPackaging(
  product: OFFProduct
): string | undefined {
  if (product.packaging?.trim()) {
    return product.packaging.trim();
  }

  if (
    product.packaging_tags &&
    product.packaging_tags.length > 0
  ) {
    return product.packaging_tags
      .map(removeLanguagePrefix)
      .join(", ");
  }

  return undefined;
}

export async function resolveByBarcode(
  rawBarcode: string
): Promise<ResolvedItem> {
  const barcode =
    normalizeBarcode(rawBarcode);

  if (!isSupportedBarcode(barcode)) {
    throw new ProductLookupError(
      "The camera detected a code, but it is not a supported grocery barcode.",
      "INVALID_BARCODE",
      barcode
    );
  }

  try {
    const response = await fetch(
      `/api/product/${encodeURIComponent(
        barcode
      )}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const data =
      (await response.json()) as ProductApiResponse;

    if (
      response.status === 404 ||
      !data.found ||
      !data.product
    ) {
      throw new ProductLookupError(
        data.error ||
          "The barcode was read, but the product was not found in Open Food Facts.",
        "NOT_FOUND",
        barcode
      );
    }

    if (!response.ok) {
      throw new ProductLookupError(
        data.error ||
          "The product lookup service returned an error.",
        "NETWORK_ERROR",
        barcode
      );
    }

    const product = data.product;

    const liveCo2PerKg =
      product.ecoscore_data?.agribalyse
        ?.co2_total;

    const categoryFp =
      findCategoryFootprint(product);

    let source: ProductSource =
      "poore-2018";

    if (
      typeof liveCo2PerKg === "number" &&
      Number.isFinite(liveCo2PerKg)
    ) {
      source =
        "open-food-facts-product";
    } else if (
      normalizeEcoGrade(
        product.ecoscore_grade
      )
    ) {
      source =
        "open-food-facts-ecoscore";
    }

    return {
      barcode,
      name: getProductName(product),
      brand:
        product.brands?.trim() ||
        undefined,
      image: getProductImage(product),
      weightG: parseQuantityToGrams(
        product.quantity ||
          product.serving_size
      ),
      ecoGrade: normalizeEcoGrade(
        product.ecoscore_grade
      ),
      packaging:
        getPackaging(product),
      liveCo2PerKg:
        typeof liveCo2PerKg === "number"
          ? liveCo2PerKg
          : undefined,
      categoryFp,
      source,
    };
  } catch (error) {
    if (
      error instanceof ProductLookupError
    ) {
      throw error;
    }

    console.error(
      "Barcode lookup failed:",
      error
    );

    throw new ProductLookupError(
      "The barcode was detected, but the product database could not be reached.",
      "NETWORK_ERROR",
      barcode
    );
  }
}

function parseQuantityToGrams(
  quantity?: string
): number | undefined {
  if (!quantity) {
    return undefined;
  }

  const cleaned = quantity
    .toLowerCase()
    .replace(/,/g, ".")
    .trim();

  const match = cleaned.match(
    /([\d.]+)\s*(kg|g|ml|cl|dl|l|oz|lb)\b/
  );

  if (!match) {
    return undefined;
  }

  const number =
    Number.parseFloat(match[1]);

  const unit = match[2];

  if (
    !Number.isFinite(number) ||
    number <= 0
  ) {
    return undefined;
  }

  switch (unit) {
    case "kg":
      return number * 1000;

    case "g":
      return number;

    case "l":
      return number * 1000;

    case "ml":
      return number;

    case "cl":
      return number * 10;

    case "dl":
      return number * 100;

    case "oz":
      return number * 28.3495;

    case "lb":
      return number * 453.592;

    default:
      return undefined;
  }
}