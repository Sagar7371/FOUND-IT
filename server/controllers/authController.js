import bcrypt from "bcryptjs";
import { z } from "zod";
import User from "../models/User.js";
import { clearAuthCookie, createToken, setAuthCookie } from "../utils/token.js";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72)
});
const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required.")
});

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt
});

export async function register(req, res) {
  const data = registerSchema.parse(req.body);
  const email = data.email.toLowerCase();
  if (await User.exists({ email })) {
    return res.status(409).json({ success: false, message: "An account with this email already exists." });
  }
  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await User.create({ name: data.name, email, passwordHash, role: "user" });
  setAuthCookie(res, createToken(user._id.toString()));
  res.status(201).json({ success: true, user: publicUser(user) });
}

export async function login(req, res) {
  const data = loginSchema.parse(req.body);
  const user = await User.findOne({ email: data.email.toLowerCase() }).select("+passwordHash");
  const valid = user && await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) return res.status(401).json({ success: false, message: "Invalid email or password." });
  if (user.status !== "active") return res.status(403).json({ success: false, message: "This account is inactive. Contact support." });
  setAuthCookie(res, createToken(user._id.toString()));
  res.json({ success: true, user: publicUser(user) });
}

export async function logout(req, res) {
  clearAuthCookie(res);
  res.json({ success: true, message: "Logged out successfully." });
}

export async function getMe(req, res) {
  res.json({ success: true, user: publicUser(req.user) });
}
