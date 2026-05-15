import mongoose from "mongoose";

const tiebreakerVoteSchema = new mongoose.Schema(
  {
    section: { type: String, required: true },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate", required: true },
    voterHashId: { type: String, required: true },
    transactionHash: { type: String, required: true },
    blockIndex: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const electionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    department: String,
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    isActive: { type: Boolean, default: false },
    resultsReleased: { type: Boolean, default: false },
    tiebreakerActive: { type: Boolean, default: false },
    tiebreakerCandidates: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Candidate" },
    ],
    tiebreakerVotes: [tiebreakerVoteSchema],
    tiebreakerWinner: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate" },
  },
  { timestamps: true }
);

// Time is the only authority. An election is live strictly between its
// configured start and end times — no admin pause/resume override.
electionSchema.methods.isLive = function () {
  const now = Date.now();
  return this.startTime.getTime() <= now && this.endTime.getTime() >= now;
};

// Results are visible strictly after the configured end time. No admin
// "release early" override.
electionSchema.methods.areResultsVisible = function () {
  return Date.now() > this.endTime.getTime();
};

// Has the election window opened yet?
electionSchema.methods.hasStarted = function () {
  return this.startTime.getTime() <= Date.now();
};

export const Election = mongoose.model("Election", electionSchema);
