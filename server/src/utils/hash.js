import crypto from "node:crypto";

export const sha256 = (input) =>
  crypto.createHash("sha256").update(String(input)).digest("hex");

// Stable hash for a voter (used as on-chain voter identity, not their PII)
export const voterHashId = (registerNumber, salt = "") =>
  sha256(`voter::${registerNumber}::${salt}`);

// Hash a block's contents
export const blockHash = ({ index, timestamp, data, previousHash, nonce }) =>
  sha256(`${index}|${timestamp}|${JSON.stringify(data)}|${previousHash}|${nonce}`);

// Simple proof-of-work (kept light to keep voting snappy)
export const mineBlock = (blockSeed, difficulty = 2) => {
  const target = "0".repeat(difficulty);
  let nonce = 0;
  let hash = blockHash({ ...blockSeed, nonce });
  while (!hash.startsWith(target)) {
    nonce += 1;
    hash = blockHash({ ...blockSeed, nonce });
  }
  return { nonce, hash };
};
