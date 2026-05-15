import { Router } from "express";
import { Candidate } from "../models/Candidate.js";
import { verifyToken, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  const filter = req.query.election ? { election: req.query.election } : {};
  const candidates = await Candidate.find(filter);
  res.json(candidates);
});

router.post("/", verifyToken, requireRole("admin"), async (req, res) => {
  const c = await Candidate.create(req.body);
  res.status(201).json(c);
});

router.patch("/:id", verifyToken, requireRole("admin"), async (req, res) => {
  const c = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!c) return res.status(404).json({ error: "Candidate not found" });
  res.json(c);
});

router.delete("/:id", verifyToken, requireRole("admin"), async (req, res) => {
  await Candidate.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
