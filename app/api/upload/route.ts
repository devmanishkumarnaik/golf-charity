import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadBase64Image } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { imageData, folder } = await req.json();

    if (!imageData) {
      return NextResponse.json({ error: "Image data required" }, { status: 400 });
    }

    const allowedFolders = ["golf-charity/charities", "golf-charity/proofs", "golf-charity/avatars"];
    const uploadFolder = folder && allowedFolders.includes(folder) ? folder : "golf-charity/general";

    // Admin check for charity uploads
    if (uploadFolder === "golf-charity/charities" && session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const result = await uploadBase64Image(imageData, uploadFolder);

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
