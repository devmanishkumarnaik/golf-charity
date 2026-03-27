import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Charity from "@/models/Charity";

// GET: list charities with optional search/filter
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const featured = searchParams.get("featured") === "true";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (category) query.category = category;
    if (featured) query.featured = true;

    const [charities, total] = await Promise.all([
      Charity.find(query)
        .sort({ featured: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Charity.countDocuments(query),
    ]);

    return NextResponse.json({
      charities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get charities error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: create charity (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, images, logo, events, featured, website, registrationNumber, category } = body;

    if (!name || !description) {
      return NextResponse.json(
        { error: "Name and description are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Convert plain string events to ICharityEvent objects (title + date)
    const parsedEvents = Array.isArray(events)
      ? events.map((e: unknown) =>
          typeof e === "string"
            ? { title: e.trim(), date: new Date() }
            : e
        ).filter((e: unknown) => e && typeof e === "object" && (e as { title?: string }).title)
      : [];

    const charity = await Charity.create({
      name,
      description,
      images: images || [],
      logo,
      events: parsedEvents,
      featured: featured || false,
      website,
      registrationNumber,
      category: category || "General",
    });

    return NextResponse.json({ charity }, { status: 201 });
  } catch (error) {
    console.error("Create charity error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
