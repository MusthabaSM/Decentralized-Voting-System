import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    election: { type: mongoose.Schema.Types.ObjectId, ref: "Election", required: true, index: true },
    name: { type: String, required: true },
    registerNumber: String,
    department: String,
    section: String,
    position: { type: String, default: "Representative" },
    manifesto: String,
    photoUrl: String,
  },
  { timestamps: true }
);

export const Candidate = mongoose.model("Candidate", candidateSchema);
