import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const SEO_PROMPT = `Sos un experto en SEO para ecommerce B2B. Generá contenido SEO optimizado para el producto dado.

Respondé SIEMPRE en formato JSON estricto:
{
  "title": "Título SEO optimizado (max 60 chars)",
  "description": "Meta description (max 160 chars)", 
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "h1": "Heading principal optimizado",
  "score": 95
}

Reglas:
- Todo en español
- Incluí keywords de alto volumen para marketplace B2B
- Usá números y poder words en el título
- Tags deben ser relevantes para búsqueda mayorista`;

export async function POST(req: NextRequest) {
  try {
    const { productName, category, price, description } = await req.json();

    if (!productName) {
      return NextResponse.json({ error: "productName is required" }, { status: 400 });
    }

    if (GEMINI_API_KEY) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SEO_PROMPT }] },
            contents: [{
              role: "user",
              parts: [{ text: `Producto: ${productName}\nCategoría: ${category || "General"}\nPrecio: $${price || "N/A"}\nDescripción: ${description || "N/A"}` }],
            }],
            generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 500,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const seo = JSON.parse(text);
          return NextResponse.json({ ...seo, powered: "gemini" });
        }
      }
    }

    // Fallback: generate SEO based on product info
    await new Promise((r) => setTimeout(r, 600));

    const keywords = productName.toLowerCase().split(" ").filter((w: string) => w.length > 3);
    const seo = {
      title: `${productName} | Precio Mayorista 2025 - Marketplace 360°`,
      description: `Comprá ${productName} al mejor precio mayorista. ${category ? `Categoría: ${category}.` : ""} Envío rápido, pago seguro, descuentos por volumen. ¡Pedí ahora!`,
      tags: [
        ...keywords.slice(0, 3),
        "mayorista",
        "precio bajo",
        category?.toLowerCase() || "productos",
        "B2B",
        "por mayor",
      ].slice(0, 8),
      h1: `${productName} — Mejor Precio Mayorista`,
      score: Math.floor(Math.random() * 10) + 88,
      powered: "mock",
    };

    return NextResponse.json(seo);
  } catch (error) {
    console.error("SEO API error:", error);
    return NextResponse.json({ error: "SEO generation failed" }, { status: 500 });
  }
}
