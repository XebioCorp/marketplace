import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getAdminDb } from "@/lib/firebase-admin";

const getStripe = () => new Stripe(process.env.STRIPE_SECRET_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const stripe = getStripe();
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
    const body = await request.text();
    const sig = request.headers.get("stripe-signature");

    let event: Stripe.Event;

    // Verify webhook signature if secret is set
    if (endpointSecret && sig) {
      try {
        event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Invalid signature";
        console.error("Webhook signature verification failed:", message);
        return NextResponse.json({ error: message }, { status: 400 });
      }
    } else {
      // In development without webhook secret, parse directly
      event = JSON.parse(body) as Stripe.Event;
    }

    const adminDb = getAdminDb();

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        // Create order in Firestore
        const order = {
          stripeSessionId: session.id,
          buyerEmail: session.customer_email || session.customer_details?.email || "unknown",
          buyerId: session.metadata?.userId || null,
          status: "confirmed",
          total: (session.amount_total || 0) / 100,
          currency: session.currency || "usd",
          paymentStatus: session.payment_status,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        await adminDb.collection("orders").add(order);
        console.log(`✅ Order created for session ${session.id}`);
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`❌ Payment failed: ${paymentIntent.id}`);
        break;
      }

      default:
        console.log(`⚡ Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    console.error("Webhook handler error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
