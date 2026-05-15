import { Router } from "express";
import { Block } from "../models/Block.js";
import { validateChain } from "../blockchain/chain.js";

const router = Router();

// Public explorer feed. We expose the masked candidate ONLY - never the real
// candidate id, so observers cannot tally live results.
router.get("/blocks", async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const blocks = await Block.find().sort({ index: -1 }).limit(limit);
  res.json(
    blocks.map((b) => ({
      index: b.index,
      timestamp: b.timestamp,
      previousHash: b.previousHash,
      hash: b.hash,
      nonce: b.nonce,
      verified: b.verified,
      data:
        b.data === "GENESIS"
          ? { type: "genesis" }
          : {
              type: "vote",
              transactionHash: b.data.transactionHash,
              voterHashId: b.data.voterHashId,
              candidateMask: b.data.candidateMask,
              electionId: b.data.electionId,
            },
    }))
  );
});

router.get("/status", async (_req, res) => {
  const [count, integrity, latest] = await Promise.all([
    Block.countDocuments(),
    validateChain(),
    Block.findOne().sort({ index: -1 }),
  ]);
  res.json({
    totalBlocks: count,
    verifiedTransactions: Math.max(count - 1, 0),
    integrity,
    latest: latest
      ? {
          index: latest.index,
          hash: latest.hash,
          timestamp: latest.timestamp,
        }
      : null,
  });
});

router.get("/block/:index", async (req, res) => {
  const b = await Block.findOne({ index: parseInt(req.params.index, 10) });
  if (!b) return res.status(404).json({ error: "Block not found" });
  res.json(b);
});

router.get("/tx/:hash", async (req, res) => {
  const b = await Block.findOne({ "data.transactionHash": req.params.hash });
  if (!b) return res.status(404).json({ error: "Transaction not found" });
  res.json({
    blockIndex: b.index,
    blockHash: b.hash,
    previousHash: b.previousHash,
    timestamp: b.timestamp,
    transactionHash: b.data.transactionHash,
    voterHashId: b.data.voterHashId,
    candidateMask: b.data.candidateMask,
    verified: b.verified,
  });
});

export default router;
