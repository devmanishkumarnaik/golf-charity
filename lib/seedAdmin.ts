import bcrypt from "bcryptjs";
import User from "@/models/User";

let seeded = false;

export async function seedAdmin() {
  if (seeded) return;

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn("[seedAdmin] ADMIN_EMAIL or ADMIN_PASSWORD not set — skipping.");
    return;
  }

  try {
    const existing = await User.findOne({ email: email.toLowerCase() });

    if (existing) {
      // Promote to admin if not already
      if (existing.role !== "admin") {
        await User.updateOne({ _id: existing._id }, { $set: { role: "admin" } });
        console.log("[seedAdmin] Promoted to admin:", email);
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 12);
      await User.create({
        name: "Admin",
        email: email.toLowerCase(),
        hashedPassword,
        role: "admin",
        isEmailVerified: true,
        charityPercent: 10,
        scores: [],
      });
      console.log("[seedAdmin] Admin user created:", email);
    }

    seeded = true;
  } catch (err) {
    console.error("[seedAdmin] Error seeding admin:", err);
  }
}
