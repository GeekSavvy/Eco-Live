/**
 * Sends the image to our own Next.js API route.
 *
 * The Groq API key stays on the server and is never exposed
 * inside the user's browser.
 */
export async function classifyFoodImage(
  dataUrl: string
): Promise<string | null> {
  try {
    const response = await fetch("/api/classify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: dataUrl,
      }),
    });

    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as {
      key?: unknown;
    };

    return typeof json.key === "string" ? json.key : null;
  } catch (error) {
    console.warn("Image classification is unavailable:", error);
    return null;
  }
}