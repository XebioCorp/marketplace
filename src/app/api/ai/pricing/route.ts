import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const PRICING_PROMPT = `Sos un experto en pricing para ecommerce B2B mayorista. Analizá el producto y sugerí el precio óptimo de reventa.

Respondé SIEMPRE en formato JSON estricto:
{
  "suggestedRetailPrice": 25.99,
  "marginPercent": 42,
  "confidence": 87,
  "reasoning": "Explicación breve del análisis",
  "volumeDiscounts": [
    {"minQty": 100, "discount": 5},
    {"minQty": 500, "discount": 10},
    {"minQty": 1000, "discount": 15}
  ],
  "competitorRange": {"min": 20.00, "max": 35.00},
  "recommendation": "Recomendación específica corta"
}

Reglas: Todo en español. Basá la sugerencia en márgenes típicos de retail (40-200% según categoría).`;

export async function POST(req: NextRequest) {
  try {
    const { productName, wholesalePrice, category, minOrder } = await req.json();

    if (!productName || !wholesalePrice) {
      return NextResponse.json({ error: "productName and wholesalePrice are required" }, { status: 400 });
    }

    if (GEMINI_API_KEY) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: PRICING_PROMPT }] },
            contents: [{
              role: "user",
              parts: [{ text: `Producto: ${productName}\nPrecio mayorista: $${wholesalePrice}\nCategoría: ${category || "General"}\nPedido mínimo: ${minOrder || "N/A"} unidades` }],
            }],
            generationConfig: {
              temperature: 0.4,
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
          const pricing = JSON.parse(text);
          return NextResponse.json({ ...pricing, powered: "gemini" });
        }
      }
    }

    // Fallback: calculate based on category margins
    await new Promise((r) => setTimeout(r, 500));

    const categoryMargins: Record<string, number> = {
      electronica: 1.6,
      moda: 2.0,
      accesorios: 2.5,
      calzado: 1.8,
      salud: 2.2,
      hogar: 1.7,
      deportes: 1.9,
      herramientas: 1.6,
    };

    const margin = categoryMargins[category?.toLowerCase() || ""] || 1.8;
    const suggestedRetailPrice = Math.round(wholesalePrice * margin * 100) / 100;
    const marginPercent = Math.round((margin - 1) * 100);

    return NextResponse.json({
      suggestedRetailPrice,
      marginPercent,
      confidence: Math.floor(Math.random() * 10) + 82,
      reasoning: `Basado en márgenes típicos de ${category || "la categoría"} (${marginPercent}%), el precio sugerido de $${suggestedRetailPrice.toFixed(2)} maximiza ventas manteniendo competitividad.`,
      volumeDiscounts: [
        { minQty: (minOrder || 50) * 2, discount: 5 },
        { minQty: (minOrder || 50) * 5, discount: 10 },
        { minQty: (minOrder || 50) * 10, discount: 15 },
      ],
      competitorRange: {
        min: Math.round(suggestedRetailPrice * 0.85 * 100) / 100,
        max: Math.round(suggestedRetailPrice * 1.25 * 100) / 100,
      },
      recommendation: `Precio óptimo: $${suggestedRetailPrice.toFixed(2)}/ud para maximizar margen (${marginPercent}%) en ${category || "esta categoría"}.`,
      powered: "mock",
    });
  } catch (error) {
    console.error("Pricing API error:", error);
    return NextResponse.json({ error: "Pricing analysis failed" }, { status: 500 });
  }
}
