import mongoose from "mongoose";

// We keep the bare minimum here: a hashed voter identity (NOT the register number)
// and the candidate id. This is the encrypted vote record kept off-chain to
// support tallying without exposing PII.
const voteSchema = new mongoose.Schema(
  {
    election: { type: mongoose.Schema.Types.ObjectId, ref: "Election", required: true, index: true },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate", required: true, index: true },
    voterHashId: { type: String, required: true, index: true },
    transactionHash: { type: String, required: true, unique: true },
    blockIndex: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One voter can vote only once per election
voteSchema.index({ election: 1, voterHashId: 1 }, { unique: true });

export const Vote = mongoose.model("Vote", voteSchema);
