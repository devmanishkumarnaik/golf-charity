import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Winner from "@/models/Winner";
import { uploadBase64Image } from "@/lib/cloudinary";

// POST: upload proof for winner
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const winner = await Winner.findById(id);
    if (!winner) {
      return NextResponse.json({ error: "Winner record not found" }, { status: 404 });
    }

    if (winner.userId.toString() !== session.user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    if (winner.verificationStatus !== "pending") {
      return NextResponse.json(
        { error: "Proof can only be uploaded for pending verifications" },
        { status: 409 }
      );
    }

    const { imageData } = await req.json();

    if (!imageData) {
      return NextResponse.json({ error: "Image data required" }, { status: 400 });
    }

    // Upload to Cloudinary
    const result = await uploadBase64Image(imageData, "golf-charity/proofs");

    winner.proofUrl = result.secure_url;
    winner.proofPublicId = result.public_id;
    await winner.save();

    return NextResponse.json({
      message: "Proof uploaded successfully",
      proofUrl: result.secure_url,
    });
  } catch (error) {
    console.error("Upload proof error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
