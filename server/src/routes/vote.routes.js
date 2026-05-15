import { Router } from "express";
import { Voter } from "../models/Voter.js";
import { Vote } from "../models/Vote.js";
import { Election } from "../models/Election.js";
import { verifyToken, requireRole } from "../middleware/auth.js";
import { sha256 } from "../utils/hash.js";
import { addBlock, maskCandidate } from "../blockchain/chain.js";
import { executeVoteContract, ContractError } from "../blockchain/smartContract.js";

const router = Router();

// Cast a vote. Authenticated student only. Smart-contract gates run first,
// then we mint a block, then we persist the Vote, then we mark the voter.
router.post("/cast", verifyToken, requireRole("student"), async (req, res) => {
  const { electionId, candidateId } = req.body || {};
  if (!electionId || !candidateId) {
    return res.status(400).json({ error: "electionId and candidateId required" });
  }
  try {
    const [voter, election] = await Promise.all([
      Voter.findById(req.user.sub),
      Election.findById(electionId),
    ]);
    if (!voter) return res.status(404).json({ error: "Voter not found" });
    if (!election) return res.status(404).json({ error: "Election not found" });
    await executeVoteContract({ voter, election, candidateId });

    const timestamp = Date.now();
    const candidateMask = maskCandidate(candidateId, electionId);
    const transactionHash = sha256(
      `tx::${voter.blockchainHashId}::${candidateMask}::${electionId}::${timestamp}`
    );

    const block = await addBlock({
      transactionHash,
      voterHashId: voter.blockchainHashId,
      candidateMask,
      electionId: String(electionId),
    });

    await Vote.create({
      election: election._id,
      candidate: candidateId,
      voterHashId: voter.blockchainHashId,
      transactionHash,
      blockIndex: block.index,
      timestamp: new Date(timestamp),
    });
    // Note: we intentionally do NOT set a global `hasVoted` flag on the
    // voter. A voter may vote in every election they are eligible for —
    // exactly once per election. The Vote collection's unique index
    // {election, voterHashId} enforces that.

    res.status(201).json({
      success: true,
      transactionHash,
      blockIndex: block.index,
      blockHash: block.hash,
      previousHash: block.previousHash,
      timestamp: block.timestamp,
      verified: true,
    });
  } catch (err) {
    if (err instanceof ContractError) {
      return res.status(err.status).json({ error: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: "Duplicate vote detected" });
    }
    console.error("[vote] error", err);
    res.status(500).json({ error: "Failed to record vote" });
  }
});

// Lookup my own vote receipt (transaction hash + block) without revealing the
// candidate.
router.get("/me/:electionId", verifyToken, requireRole("student"), async (req, res) => {
  const voter = await Voter.findById(req.user.sub);
  if (!voter) return res.status(404).json({ error: "Voter not found" });
  const vote = await Vote.findOne({
    election: req.params.electionId,
    voterHashId: voter.blockchainHashId,
  });
  if (!vote) return res.json({ voted: false });
  res.json({
    voted: true,
    transactionHash: vote.transactionHash,
    blockIndex: vote.blockIndex,
    timestamp: vote.timestamp,
  });
});

export default router;
