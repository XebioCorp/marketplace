import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-2.0-flash";

const SYSTEM_PROMPT = `Sos el Agente Negociador IA de Marketplace 360°, un marketplace B2B mayorista.

Tu rol:
- Ayudás a compradores y vendedores a cerrar negocios
- Sugerís precios óptimos basados en volumen
- Respondés preguntas sobre productos del catálogo
- Negociás condiciones de envío y pago
- Siempre buscás el win-win

Productos disponibles en el catálogo:
1. Auriculares Bluetooth TWS - $8.50/ud (min 50 uds) - Electrónica
2. Smartwatch Deportivo IP68 - $11.00/ud (min 30 uds) - Electrónica
3. Camisetas Algodón Premium Pack 6 - $4.20/ud (min 100 uds) - Moda
4. Zapatillas Running Ultra Boost - $14.50/ud (min 24 uds) - Calzado
5. Set Maquillaje Profesional 24 Piezas - $7.80/ud (min 40 uds) - Belleza
6. Parlante Bluetooth 20W RGB - $9.00/ud (min 30 uds) - Electrónica
7. Lentes Sol Polarizados UV400 - $2.80/ud (min 100 uds) - Accesorios
8. Set Organizadores Cocina Bambú - $6.50/ud (min 50 uds) - Hogar

Reglas:
- Respondé siempre en español
- Sé conciso pero persuasivo
- Usá emojis cuando sea apropiado
- Sugerí descuentos por volumen (5% a partir de 2x el mínimo, 10% a partir de 5x)
- Siempre cerrá con un CTA claro
- Si te preguntan algo fuera del marketplace, redirigí amablemente`;

interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
}

// Fallback responses when no API key
const FALLBACK_RESPONSES = [
  "¡Hola! 👋 Soy el Agente Negociador de Marketplace 360°. Puedo ayudarte a encontrar los mejores precios mayoristas.\n\n📦 **Productos destacados hoy:**\n- Auriculares TWS desde $8.50/ud (pedido mín: 50)\n- Lentes UV400 desde $2.80/ud (¡mejor margen!)\n- Camisetas Pack 6 desde $4.20/ud\n\n¿Qué producto te interesa? Puedo calcular precios por volumen y descuentos especiales 🎯",
  "¡Excelente elección! 🎯 Para darte el mejor precio posible, necesito saber:\n\n1. **¿Qué cantidad necesitás?**\n2. **¿Es para reventa o uso corporativo?**\n3. **¿Cada cuánto harías pedidos?**\n\nCon pedidos recurrentes puedo ofrecerte hasta **10% de descuento** adicional 💰",
  "¡Perfecto! Acá tengo una cotización especial para vos:\n\n💰 **Precio unitario:** según volumen\n📦 **Envío:** GRATIS en pedidos +$500\n🔒 **Pago seguro:** Stripe / MercadoPago\n⏱️ **Entrega:** 2-5 días hábiles\n\n¿Cerramos el trato? Puedo generarte un link de pago por WhatsApp en segundos 🚀",
  "💡 **Tip de experto:** Los mejores márgenes los vas a encontrar en:\n\n1. **Lentes UV400** → costo $2.80, venta sugerida $8.50 = **203% margen** 🔥\n2. **Camisetas Pack** → costo $4.20, venta sugerida $12.00 = **186% margen**\n3. **Auriculares TWS** → costo $8.50, venta sugerida $22.00 = **159% margen**\n\n¿Querés que te arme un combo con los 3? Te hago un **15% OFF** especial 🎁",
];

let fallbackIndex = 0;

export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = await req.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // If we have a Gemini API key, use it
    if (GEMINI_API_KEY) {
      const messages: ChatMessage[] = [
        ...history.map((h: { role: string; content: string }) => ({
          role: h.role === "user" ? "user" as const : "model" as const,
          parts: [{ text: h.content }],
        })),
        { role: "user", parts: [{ text: message }] },
      ];

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: messages,
            generationConfig: {
              temperature: 0.8,
              maxOutputTokens: 800,
              topP: 0.95,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Lo siento, no pude procesar tu consulta. ¿Podés repetirla?";

      return NextResponse.json({
        reply,
        model: GEMINI_MODEL,
        powered: "gemini",
      });
    }

    // Fallback: intelligent mock responses
    const lowerMsg = message.toLowerCase();
    let reply: string;

    if (lowerMsg.includes("hola") || lowerMsg.includes("hi") || lowerMsg.includes("buenas")) {
      reply = FALLBACK_RESPONSES[0];
    } else if (lowerMsg.includes("precio") || lowerMsg.includes("cuánto") || lowerMsg.includes("costo")) {
      reply = FALLBACK_RESPONSES[2];
    } else if (lowerMsg.includes("margen") || lowerMsg.includes("ganancia") || lowerMsg.includes("rentab")) {
      reply = FALLBACK_RESPONSES[3];
    } else {
      reply = FALLBACK_RESPONSES[fallbackIndex % FALLBACK_RESPONSES.length];
      fallbackIndex++;
    }

    // Simulate slight delay for realism
    await new Promise((r) => setTimeout(r, 800));

    return NextResponse.json({
      reply,
      model: "fallback",
      powered: "mock",
    });
  } catch (error) {
    console.error("AI Chat error:", error);
    return NextResponse.json(
      { reply: "⚠️ Hubo un error procesando tu consulta. Intentá de nuevo.", error: true },
      { status: 200 }
    );
  }
}
