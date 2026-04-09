import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminStorage } from "@/lib/firebase-admin";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  try {
    const adminAuth = getAdminAuth();
    const adminStorage = getAdminStorage();

    // Verify authentication
    const sessionCookie = request.cookies.get("__session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie, true);

    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    if (files.length > 10) {
      return NextResponse.json({ error: "Máximo 10 archivos por upload" }, { status: 400 });
    }

    const uploadedUrls: string[] = [];
    const errors: string[] = [];

    const bucket = adminStorage.bucket();

    for (const file of files) {
      // Validate type
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: tipo no permitido (solo JPG, PNG, WebP)`);
        continue;
      }

      // Validate size
      if (file.size > MAX_SIZE) {
        errors.push(`${file.name}: excede 5MB`);
        continue;
      }

      // Generate unique filename
      const ext = file.name.split(".").pop() || "jpg";
      const filename = `products/${decodedToken.uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      // Upload
      const buffer = Buffer.from(await file.arrayBuffer());
      const blob = bucket.file(filename);

      await blob.save(buffer, {
        metadata: {
          contentType: file.type,
          metadata: {
            uploadedBy: decodedToken.uid,
          },
        },
      });

      // Make public
      await blob.makePublic();

      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filename}`;
      uploadedUrls.push(publicUrl);
    }

    return NextResponse.json({
      success: true,
      urls: uploadedUrls,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: unknown) {
    console.error("Upload error:", error);
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
