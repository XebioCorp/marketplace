import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import prisma from "@/lib/prisma";

// GET — List products with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const sellerId = searchParams.get("sellerId");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: Record<string, unknown> = { active: true };

    if (category) where.category = category;
    if (sellerId) where.sellerId = sellerId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        seller: {
          select: { id: true, name: true, avatar: true },
        },
      },
    });

    return NextResponse.json({ products });
  } catch (error: unknown) {
    console.error("Products fetch error:", error);
    // Return empty products if DB not ready yet (no migration run)
    return NextResponse.json({ products: [] });
  }
}

// POST — Create a new product (requires auth + seller role)
export async function POST(request: NextRequest) {
  try {
    const adminAuth = getAdminAuth();

    // Verify authentication
    const sessionCookie = request.cookies.get("__session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie, true);

    // Check if user is a seller
    const user = await prisma.user.findUnique({
      where: { id: decodedToken.uid },
    });

    if (!user || user.type !== "seller") {
      return NextResponse.json({ error: "Solo vendedores pueden crear productos" }, { status: 403 });
    }

    const body = await request.json();

    // Validate required fields
    const required = ["name", "description", "price", "minOrder", "category"];
    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json({ error: `Campo requerido: ${field}` }, { status: 400 });
      }
    }

    // Generate slug
    const slug = body.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80) + `-${Date.now().toString(36)}`;

    const product = await prisma.product.create({
      data: {
        name: String(body.name).slice(0, 200),
        slug,
        description: String(body.description).slice(0, 2000),
        price: Math.max(0.01, Number(body.price)),
        minOrder: Math.max(1, Math.floor(Number(body.minOrder))),
        category: String(body.category),
        images: Array.isArray(body.images) ? body.images.slice(0, 10) : [],
        stock: Math.max(0, Math.floor(Number(body.stock || 0))),
        tags: Array.isArray(body.tags) ? body.tags.slice(0, 20) : [],
        sellerId: decodedToken.uid,
      },
      include: {
        seller: {
          select: { id: true, name: true, avatar: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      product,
    }, { status: 201 });
  } catch (error: unknown) {
    console.error("Product creation error:", error);
    const message = error instanceof Error ? error.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
