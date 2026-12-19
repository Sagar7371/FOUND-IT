import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";

async function main() {
  const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.");
  if (ADMIN_PASSWORD.length < 12) throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  await mongoose.connect(MONGO_URI);
  const email = ADMIN_EMAIL.toLowerCase().trim();
  if (await User.exists({ email })) throw new Error("An account with ADMIN_EMAIL already exists.");
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const user = await User.create({ name: ADMIN_NAME || "FindIt Administrator", email, passwordHash, role: "admin" });
  console.log(`Admin account created: ${user.email}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(async () => {
  await mongoose.disconnect();
});
