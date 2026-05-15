import { Router } from "express";
import bcrypt from "bcryptjs";
import { Voter } from "../models/Voter.js";
import { Admin } from "../models/Admin.js";
import { signToken, verifyToken } from "../middleware/auth.js";

const router = Router();

router.post("/student/login", async (req, res) => {
  const { registerNumber, password } = req.body || {};
  if (!registerNumber || !password) {
    return res.status(400).json({ error: "registerNumber and password required" });
  }
  const voter = await Voter.findOne({ registerNumber });
  if (!voter) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await bcrypt.compare(password, voter.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const token = signToken({
    sub: voter._id.toString(),
    role: "student",
    voterHashId: voter.blockchainHashId,
  });
  res.json({
    token,
    user: {
      id: voter._id,
      name: voter.name,
      registerNumber: voter.registerNumber,
      department: voter.department,
      section: voter.section,
      voterId: voter.voterId,
      blockchainHashId: voter.blockchainHashId,
      isSectionRep: voter.isSectionRep,
    },
  });
});

router.post("/admin/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "username and password required" });
  }
  const admin = await Admin.findOne({ username });
  if (!admin) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const token = signToken({ sub: admin._id.toString(), role: "admin" });
  res.json({ token, user: { id: admin._id, username: admin.username } });
});

router.get("/me", verifyToken, async (req, res) => {
  if (req.user.role === "admin") {
    const a = await Admin.findById(req.user.sub).select("-passwordHash");
    return res.json({ role: "admin", user: a });
  }
  const v = await Voter.findById(req.user.sub).select("-passwordHash");
  res.json({ role: "student", user: v });
});

export default router;
