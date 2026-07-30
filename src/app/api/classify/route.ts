import { NextResponse } from "next/server";
import { FOOTPRINTS } from "@/data/footprints";

export const runtime = "nodejs";

const MODEL = "qwen/qwen3.6-27b";
const MAX_IMAGE_BYTES = 4_500_000;

function normalizeFoodKey(value: string): string | null {
  const raw = value.trim().toLowerCase();

  if (FOOTPRINTS[raw]) {
    return raw;
  }

  const cleaned = raw.replace(/[^a-z-]/g, "");

  if (FOOTPRINTS[cleaned]) {
    return cleaned;
  }

  const matchingKey = Object.keys(FOOTPRINTS).find((key) => {
    const label = FOOTPRINTS[key].label.toLowerCase();

    return raw.includes(key) || raw.includes(label);
  });

  return matchingKey ?? null;
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        key: null,
        reason: "Groq AI is not configured",
      },
      {
        status: 503,
      }
    );
  }

  try {
    const body = (await request.json()) as {
      image?: unknown;
    };

    if (
      typeof body.image !== "string" ||
      !body.image.startsWith("data:image/")
    ) {
      return NextResponse.json(
        {
          error: "A valid image data URL is required",
        },
        {
          status: 400,
        }
      );
    }

    const estimatedBytes = Math.ceil((body.image.length * 3) / 4);

    if (estimatedBytes > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        {
          error: "The image is too large",
        },
        {
          status: 413,
        }
      );
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: MODEL,
          temperature: 0.01,
          max_completion_tokens: 24,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text:
                    "Identify the main grocery food or drink in this image. " +
                    "Return exactly one lowercase category key from this list: " +
                    Object.keys(FOOTPRINTS).join(", ") +
                    ". Return unknown when uncertain.",
                },
                {
                  type: "image_url",
                  image_url: {
                    url: body.image,
                  },
                },
              ],
            },
          ],
        }),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      const detail = await response.text().catch(() => "");

      console.error(
        "Groq classification failed:",
        response.status,
        detail.slice(0, 300)
      );

      return NextResponse.json(
        {
          key: null,
          reason: "AI classification failed",
        },
        {
          status: 502,
        }
      );
    }

    const json = (await response.json()) as {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
    };

    const answer = json.choices?.[0]?.message?.content ?? "";

    return NextResponse.json({
      key: normalizeFoodKey(answer),
    });
  } catch (error) {
    console.error("Classification route error:", error);

    return NextResponse.json(
      {
        key: null,
        reason: "Invalid classification request",
      },
      {
        status: 400,
      }
    );
  }
}