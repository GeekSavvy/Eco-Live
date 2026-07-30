import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type OpenFoodFactsProduct = {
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

type OpenFoodFactsResponse = {
  status?: number;
  status_verbose?: string;
  code?: string;
  product?: OpenFoodFactsProduct;
};

function normalizeBarcode(value: string): string {
  return value.replace(/\D/g, "").trim();
}

function isSupportedBarcode(value: string): boolean {
  return [8, 12, 13, 14].includes(value.length);
}

function buildOpenFoodFactsUrl(
  barcode: string
): string {
  const fields = [
    "code",
    "product_name",
    "product_name_en",
    "generic_name",
    "generic_name_en",
    "brands",
    "quantity",
    "serving_size",
    "image_front_url",
    "image_front_small_url",
    "image_url",
    "categories",
    "categories_tags",
    "food_groups",
    "food_groups_tags",
    "packaging",
    "packaging_tags",
    "ingredients_text",
    "ingredients_text_en",
    "ecoscore_grade",
    "ecoscore_data",
  ].join(",");

  return (
    `https://world.openfoodfacts.org/api/v2/product/` +
    `${encodeURIComponent(barcode)}.json?fields=` +
    encodeURIComponent(fields)
  );
}

export async function GET(
  _request: Request,
  context: {
    params: Promise<{
      barcode: string;
    }>;
  }
) {
  try {
    const { barcode: barcodeParameter } =
      await context.params;

    const barcode = normalizeBarcode(
      barcodeParameter
    );

    if (!isSupportedBarcode(barcode)) {
      return NextResponse.json(
        {
          found: false,
          error:
            "The detected code is not a supported EAN, UPC or GTIN barcode.",
          barcode,
        },
        {
          status: 400,
        }
      );
    }

    const response = await fetch(
      buildOpenFoodFactsUrl(barcode),
      {
        method: "GET",

        headers: {
          Accept: "application/json",

          /*
           * The request happens on the Next.js server,
           * so this header is allowed here.
           */
          "User-Agent":
            "EcoLens/1.0 product-footprint-demo",
        },

        cache: "no-store",
      }
    );

    if (!response.ok) {
      console.error(
        "Open Food Facts HTTP error:",
        response.status,
        response.statusText
      );

      return NextResponse.json(
        {
          found: false,
          error:
            "The product database could not be reached.",
          barcode,
        },
        {
          status: 502,
        }
      );
    }

    const data =
      (await response.json()) as OpenFoodFactsResponse;

    if (
      data.status !== 1 ||
      !data.product
    ) {
      return NextResponse.json(
        {
          found: false,
          error:
            "The barcode was detected correctly, but this product is not yet available in Open Food Facts.",
          barcode,
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      found: true,
      barcode,
      product: data.product,
    });
  } catch (error) {
    console.error(
      "Product barcode API error:",
      error
    );

    return NextResponse.json(
      {
        found: false,
        error:
          "An unexpected product lookup error occurred.",
      },
      {
        status: 500,
      }
    );
  }
}