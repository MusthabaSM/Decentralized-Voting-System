import { Vote } from "../models/Vote.js";
import { Voter } from "../models/Voter.js";
import { Candidate } from "../models/Candidate.js";
import { validateChain } from "./chain.js";

// "Smart contract" simulation. Every gate the on-chain code would enforce is
// checked here before a vote block is created. If any check fails we throw a
// ContractError with an HTTP status so the route can return a clean response.
export class ContractError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function executeVoteContract({ voter, election, candidateId }) {
  if (!election.isLive()) {
    throw new ContractError("Election is not currently active", 409);
  }
  const candidate = await Candidate.findOne({
    _id: candidateId,
    election: election._id,
  });
  if (!candidate) {
    throw new ContractError("Candidate is not registered for this election", 400);
  }
  // A voter may vote once *per election*. The Vote collection's unique index
  // {election, voterHashId} is the source of truth — we check it here to give
  // a clean error rather than relying on the index alone.
  const existing = await Vote.findOne({
    election: election._id,
    voterHashId: voter.blockchainHashId,
  });
  if (existing) {
    throw new ContractError("You have already voted in this election", 409);
  }
  const integrity = await validateChain();
  if (!integrity.valid) {
    throw new ContractError("Blockchain integrity check failed", 500);
  }
  return { candidate };
}

// Re-verify eligibility without mutating anything. Per-election only.
export async function canVote({ voterId, electionId }) {
  const voter = await Voter.findById(voterId);
  if (!voter) return { ok: false, reason: "Voter not found" };
  const existing = await Vote.findOne({
    election: electionId,
    voterHashId: voter.blockchainHashId,
  });
  if (existing) return { ok: false, reason: "Already voted in this election" };
  return { ok: true };
}
