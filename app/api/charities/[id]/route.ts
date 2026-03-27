import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Charity from "@/models/Charity";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();
    const charity = await Charity.findById(id).lean();

    if (!charity) {
      return NextResponse.json({ error: "Charity not found" }, { status: 404 });
    }

    return NextResponse.json({ charity });
  } catch (error) {
    console.error("Get charity error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { id } = await params;
    await connectDB();
    const body = await req.json();

    // Convert plain string events to ICharityEvent objects
    if (Array.isArray(body.events)) {
      body.events = body.events
        .map((e: unknown) =>
          typeof e === "string"
            ? { title: e.trim(), date: new Date() }
            : e
        )
        .filter((e: unknown) => e && typeof e === "object" && (e as { title?: string }).title);
    }

    const charity = await Charity.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!charity) {
      return NextResponse.json({ error: "Charity not found" }, { status: 404 });
    }

    return NextResponse.json({ charity });
  } catch (error) {
    console.error("Update charity error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { id } = await params;
    await connectDB();
    const charity = await Charity.findByIdAndDelete(id);

    if (!charity) {
      return NextResponse.json({ error: "Charity not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Charity deleted successfully" });
  } catch (error) {
    console.error("Delete charity error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
