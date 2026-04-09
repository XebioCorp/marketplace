import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import prisma from "@/lib/prisma";

// POST — Create or get user profile after authentication
export async function POST(request: NextRequest) {
  try {
    const { idToken, userType } = await request.json();

    if (!idToken) {
      return NextResponse.json({ error: "Missing idToken" }, { status: 400 });
    }

    // Verify the ID token with Firebase Admin SDK
    const adminAuth = getAdminAuth();
    const decodedToken = await adminAuth.verifyIdToken(idToken);

    // Upsert user in PostgreSQL (create if not exists, return if exists)
    const user = await prisma.user.upsert({
      where: { id: decodedToken.uid },
      update: {
        // Update name/avatar if they changed in Google
        name: decodedToken.name || decodedToken.email?.split("@")[0] || "User",
        avatar: decodedToken.picture || "",
      },
      create: {
        id: decodedToken.uid,
        name: decodedToken.name || decodedToken.email?.split("@")[0] || "User",
        email: decodedToken.email || "",
        type: userType || "buyer",
        avatar: decodedToken.picture || "",
      },
    });

    const profile = {
      uid: user.id,
      name: user.name,
      email: user.email,
      type: user.type,
      avatar: user.avatar,
    };

    // Also create session cookie
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

    const response = NextResponse.json({
      success: true,
      profile,
    });

    response.cookies.set("__session", sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 5,
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    console.error("Profile sync error:", error);
    const message = error instanceof Error ? error.message : "Failed to sync profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
