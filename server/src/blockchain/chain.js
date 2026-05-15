import { Block } from "../models/Block.js";
import { blockHash, mineBlock, sha256 } from "../utils/hash.js";

const DIFFICULTY = 2; // 2 leading zeros - lightweight PoW

// Ensure a genesis block exists. Idempotent.
export async function ensureGenesis() {
  const existing = await Block.findOne({ index: 0 });
  if (existing) return existing;
  const seed = {
    index: 0,
    timestamp: new Date("2025-01-01T00:00:00Z").getTime(),
    data: "GENESIS",
    previousHash: "0".repeat(64),
  };
  const { nonce, hash } = mineBlock(seed, DIFFICULTY);
  return Block.create({
    index: 0,
    timestamp: new Date(seed.timestamp),
    data: "GENESIS",
    previousHash: seed.previousHash,
    hash,
    nonce,
    verified: true,
  });
}

// Append a new vote block. `data` should already contain the masked candidate.
export async function addBlock(data) {
  const last = await Block.findOne().sort({ index: -1 });
  const previousHash = last?.hash ?? "0".repeat(64);
  const index = (last?.index ?? -1) + 1;
  const timestamp = Date.now();
  const seed = { index, timestamp, data, previousHash };
  const { nonce, hash } = mineBlock(seed, DIFFICULTY);
  return Block.create({
    index,
    timestamp: new Date(timestamp),
    data,
    previousHash,
    hash,
    nonce,
    verified: true,
  });
}

// Re-validate the entire chain by recomputing every block's hash and checking
// the previousHash links. Returns { valid, invalidIndex }.
export async function validateChain() {
  const blocks = await Block.find().sort({ index: 1 });
  for (let i = 0; i < blocks.length; i += 1) {
    const b = blocks[i];
    const recomputed = blockHash({
      index: b.index,
      timestamp: b.timestamp.getTime(),
      data: b.data,
      previousHash: b.previousHash,
      nonce: b.nonce,
    });
    if (recomputed !== b.hash) return { valid: false, invalidIndex: b.index };
    if (i > 0 && blocks[i - 1].hash !== b.previousHash) {
      return { valid: false, invalidIndex: b.index };
    }
  }
  return { valid: true };
}

// Hide the candidate identity behind a one-way mask. The mask is reversible by
// brute-forcing against the known candidate set, but only the backend has that
// list mapped to the election, so explorer consumers can't infer the winner.
export const maskCandidate = (candidateId, electionId) =>
  sha256(`candidate::${candidateId}::${electionId}`);
