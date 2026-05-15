import { Router } from "express";
import { Voter } from "../models/Voter.js";
import { Vote } from "../models/Vote.js";
import { Block } from "../models/Block.js";
import { Election } from "../models/Election.js";
import { Candidate } from "../models/Candidate.js";
import { verifyToken, requireRole } from "../middleware/auth.js";
import { importVotersFromCSV } from "../utils/csvImporter.js";
import { validateChain } from "../blockchain/chain.js";

const router = Router();

router.use(verifyToken, requireRole("admin"));

// Top-level dashboard widget data
router.get("/overview", async (_req, res) => {
  const [totalVoters, votesCast, totalBlocks, elections, integrity] =
    await Promise.all([
      Voter.countDocuments(),
      Vote.countDocuments(),
      Block.countDocuments(),
      Election.countDocuments(),
      validateChain(),
    ]);
  res.json({
    totalVoters,
    votesCast,
    participation: totalVoters ? +((votesCast / totalVoters) * 100).toFixed(2) : 0,
    totalBlocks,
    verifiedTransactions: Math.max(totalBlocks - 1, 0),
    elections,
    blockchainStatus: integrity.valid ? "VERIFIED" : "TAMPERED",
    tamperAlerts: integrity.valid ? 0 : 1,
    invalidBlockIndex: integrity.valid ? null : integrity.invalidIndex,
  });
});

router.get("/voters", async (req, res) => {
  const q = req.query.q?.toString().trim();
  const filter = q
    ? {
        $or: [
          { name: new RegExp(q, "i") },
          { registerNumber: new RegExp(q, "i") },
          { voterId: new RegExp(q, "i") },
        ],
      }
    : {};
  const voters = await Voter.find(filter)
    .select("-passwordHash")
    .limit(500)
    .sort({ registerNumber: 1 });
  res.json(voters);
});

router.post("/import-csv", async (req, res) => {
  const csvPath = req.body?.csvPath || process.env.CSV_PATH || "./data/students.csv";
  try {
    const result = await importVotersFromCSV(csvPath);
    res.json({ ok: true, ...result });
  } catch (err) {
    console.error("[admin] csv import failed", err);
    res.status(500).json({ error: "Import failed" });
  }
});

// Hard reset (clears votes + blocks + voter flags). Useful during development.
router.post("/reset-chain", async (_req, res) => {
  await Promise.all([
    Vote.deleteMany({}),
    Block.deleteMany({}),
    Voter.updateMany({}, { $set: { hasVoted: false, votedAt: null } }),
  ]);
  res.json({ ok: true, message: "Blockchain and votes cleared" });
});

export default router;
