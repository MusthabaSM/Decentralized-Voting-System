import mongoose from "mongoose";

const blockSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true, unique: true },
    timestamp: { type: Date, required: true },
    // For the genesis block this is the string "GENESIS". For vote blocks it
    // carries: { transactionHash, voterHashId, candidateMask, electionId }.
    // candidateMask is sha256(candidateId|electionId) so the explorer cannot
    // tell which candidate received the vote until results are released.
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    previousHash: { type: String, required: true },
    hash: { type: String, required: true, unique: true },
    nonce: { type: Number, default: 0 },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Block = mongoose.model("Block", blockSchema);
