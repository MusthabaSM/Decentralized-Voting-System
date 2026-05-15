import mongoose from "mongoose";

const voterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    registerNumber: { type: String, required: true, unique: true, index: true },
    department: { type: String, required: true },
    section: { type: String, required: true },
    year: String,
    semester: String,
    email: String,
    contactNumber: String,
    voterId: { type: String, required: true, unique: true }, // short human ID
    blockchainHashId: { type: String, required: true, unique: true }, // sha256 voter identity
    passwordHash: { type: String, required: true },
    hasVoted: { type: Boolean, default: false },
    votedAt: Date,
    isSectionRep: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Voter = mongoose.model("Voter", voterSchema);
