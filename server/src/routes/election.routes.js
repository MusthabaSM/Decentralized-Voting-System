import { Router } from "express";
import { Election } from "../models/Election.js";
import { Candidate } from "../models/Candidate.js";
import { Vote } from "../models/Vote.js";
import { Voter } from "../models/Voter.js";
import { verifyToken, requireRole, optionalToken } from "../middleware/auth.js";
import { sha256 } from "../utils/hash.js";
import { addBlock, maskCandidate } from "../blockchain/chain.js";

const REQUIRED_REP_SECTIONS = ["A", "B", "C"];

const router = Router();

// Look up whether the authenticated student has already voted in this
// election. Returns null if not authenticated as a student.
async function studentVoteStatus(req, electionId) {
  if (!req.user || req.user.role !== "student") return null;
  const voter = await Voter.findById(req.user.sub);
  if (!voter) return null;
  const vote = await Vote.findOne({
    election: electionId,
    voterHashId: voter.blockchainHashId,
  });
  return {
    voted: Boolean(vote),
    voterId: voter._id,
    transactionHash: vote?.transactionHash || null,
    blockIndex: vote?.blockIndex ?? null,
    timestamp: vote?.timestamp || null,
  };
}

// Compute tally + detect tie + lazily activate the tiebreaker. If the top
// candidates share the same vote count and the window has closed, we flip the
// election into tiebreakerActive mode (idempotent — only mutates once) so
// section reps can cast deciding votes.
async function buildResultPayload(election) {
  const totalVotes = await Vote.countDocuments({ election: election._id });
  const totalVoters = await Voter.countDocuments({});
  const base = {
    id: election._id,
    title: election.title,
    department: election.department,
    startTime: election.startTime,
    endTime: election.endTime,
    totalVotes,
    totalVoters,
    participation: totalVoters ? +((totalVotes / totalVoters) * 100).toFixed(2) : 0,
    resultsVisible: election.areResultsVisible(),
  };
  if (!election.areResultsVisible()) {
    return { ...base, candidates: [], message: "Results locked until election ends" };
  }
  const candidates = await Candidate.find({ election: election._id });
  const tallies = await Promise.all(
    candidates.map(async (c) => ({
      id: c._id,
      name: c.name,
      photoUrl: c.photoUrl,
      manifesto: c.manifesto,
      department: c.department,
      section: c.section,
      votes: await Vote.countDocuments({ election: election._id, candidate: c._id }),
    }))
  );
  tallies.sort((a, b) => b.votes - a.votes);

  const topVotes = tallies[0]?.votes ?? 0;
  const tiedAtTop = topVotes > 0 ? tallies.filter((t) => t.votes === topVotes) : [];
  const isTie = tiedAtTop.length > 1;

  // Lazily flip the election into tiebreaker mode the first time we observe a
  // tie after the window closes.
  if (
    isTie &&
    !election.tiebreakerActive &&
    !election.tiebreakerWinner &&
    election.tiebreakerCandidates.length === 0
  ) {
    election.tiebreakerActive = true;
    election.tiebreakerCandidates = tiedAtTop.map((t) => t.id);
    await election.save();
  }

  let tiebreaker = null;
  if (election.tiebreakerActive || election.tiebreakerWinner) {
    const repVotesBySection = {};
    for (const tv of election.tiebreakerVotes) {
      repVotesBySection[tv.section] = {
        section: tv.section,
        candidateId: String(tv.candidate),
        transactionHash: tv.transactionHash,
        blockIndex: tv.blockIndex,
        timestamp: tv.timestamp,
      };
    }
    const repCounts = {};
    for (const tv of election.tiebreakerVotes) {
      const k = String(tv.candidate);
      repCounts[k] = (repCounts[k] || 0) + 1;
    }
    const tiedSet = new Set(election.tiebreakerCandidates.map(String));
    const tiebreakerCandidates = tallies
      .filter((t) => tiedSet.has(String(t.id)))
      .map((t) => ({ ...t, repVotes: repCounts[String(t.id)] || 0 }));
    tiebreaker = {
      active: election.tiebreakerActive,
      requiredSections: REQUIRED_REP_SECTIONS,
      sectionsVoted: Object.keys(repVotesBySection),
      sectionsPending: REQUIRED_REP_SECTIONS.filter((s) => !repVotesBySection[s]),
      votes: Object.values(repVotesBySection),
      candidates: tiebreakerCandidates,
      winnerId: election.tiebreakerWinner ? String(election.tiebreakerWinner) : null,
    };
  }

  let winner = null;
  let status = "decided";
  if (election.tiebreakerWinner) {
    const w = tallies.find((t) => String(t.id) === String(election.tiebreakerWinner));
    if (w) winner = { ...w, viaTiebreaker: true };
    status = "tiebreaker-decided";
  } else if (election.tiebreakerActive) {
    winner = null;
    status = "tiebreaker-pending";
  } else if (isTie) {
    winner = null;
    status = "tied";
  } else if (tallies[0] && tallies[0].votes > 0) {
    winner = tallies[0];
  } else {
    winner = null;
    status = "no-votes";
  }

  return {
    ...base,
    candidates: tallies,
    winner,
    status,
    tiebreaker,
  };
}

// Public: list of all elections with high-level stats. When called with a
// student token, each election is enriched with the caller's `myVote` status
// so the dashboard can show "voted" per election (not globally).
router.get("/", optionalToken, async (req, res) => {
  const elections = await Election.find().sort({ startTime: -1 });
  const enriched = await Promise.all(
    elections.map(async (e) => {
      const [votes, totalVoters, myVote] = await Promise.all([
        Vote.countDocuments({ election: e._id }),
        Voter.countDocuments({}),
        studentVoteStatus(req, e._id),
      ]);
      return {
        id: e._id,
        title: e.title,
        description: e.description,
        department: e.department,
        startTime: e.startTime,
        endTime: e.endTime,
        isLive: e.isLive(),
        hasStarted: e.hasStarted(),
        resultsVisible: e.areResultsVisible(),
        tiebreakerActive: e.tiebreakerActive,
        tiebreakerDecided: Boolean(e.tiebreakerWinner),
        totalVotes: votes,
        totalVoters,
        participation: totalVoters ? +((votes / totalVoters) * 100).toFixed(2) : 0,
        myVote,
      };
    })
  );
  res.json(enriched);
});

// Public: single election + candidates (manifesto-visible, vote-count-hidden)
router.get("/:id", optionalToken, async (req, res) => {
  const e = await Election.findById(req.params.id);
  if (!e) return res.status(404).json({ error: "Election not found" });
  const candidates = await Candidate.find({ election: e._id });
  const [votes, totalVoters, myVote] = await Promise.all([
    Vote.countDocuments({ election: e._id }),
    Voter.countDocuments({}),
    studentVoteStatus(req, e._id),
  ]);
  res.json({
    id: e._id,
    title: e.title,
    description: e.description,
    department: e.department,
    startTime: e.startTime,
    endTime: e.endTime,
    isLive: e.isLive(),
    hasStarted: e.hasStarted(),
    resultsVisible: e.areResultsVisible(),
    totalVotes: votes,
    totalVoters,
    participation: totalVoters ? +((votes / totalVoters) * 100).toFixed(2) : 0,
    myVote,
    candidates: candidates.map((c) => ({
      id: c._id,
      name: c.name,
      registerNumber: c.registerNumber,
      department: c.department,
      section: c.section,
      position: c.position,
      manifesto: c.manifesto,
      photoUrl: c.photoUrl,
    })),
  });
});

// Public: results endpoint - only reveals candidate counts if window closed
router.get("/:id/results", async (req, res) => {
  const e = await Election.findById(req.params.id);
  if (!e) return res.status(404).json({ error: "Election not found" });
  res.json(await buildResultPayload(e));
});

// Section rep tiebreaker vote. Only callable when:
//  - election results are visible AND tiebreakerActive
//  - voter is flagged isSectionRep
//  - voter's department matches election.department
//  - voter's section hasn't already cast a tiebreak vote
//  - candidateId is in election.tiebreakerCandidates
router.post(
  "/:id/tiebreak/cast",
  verifyToken,
  requireRole("student"),
  async (req, res) => {
    const { candidateId } = req.body || {};
    if (!candidateId) return res.status(400).json({ error: "candidateId required" });
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ error: "Election not found" });
    if (!election.areResultsVisible()) {
      return res.status(400).json({ error: "Election window still open" });
    }
    if (!election.tiebreakerActive) {
      return res.status(400).json({ error: "Tiebreaker is not active for this election" });
    }
    if (election.tiebreakerWinner) {
      return res.status(409).json({ error: "Tiebreaker already decided" });
    }
    const voter = await Voter.findById(req.user.sub);
    if (!voter) return res.status(404).json({ error: "Voter not found" });
    if (!voter.isSectionRep) {
      return res.status(403).json({ error: "Only section representatives can cast tiebreak votes" });
    }
    if (election.department && voter.department !== election.department) {
      return res.status(403).json({ error: "Voter department does not match election" });
    }
    if (!REQUIRED_REP_SECTIONS.includes(voter.section)) {
      return res.status(403).json({ error: `Section ${voter.section} is not a recognised rep section` });
    }
    if (election.tiebreakerVotes.some((tv) => tv.section === voter.section)) {
      return res.status(409).json({ error: `Section ${voter.section} has already voted` });
    }
    const candidateIsTied = election.tiebreakerCandidates.some(
      (c) => String(c) === String(candidateId)
    );
    if (!candidateIsTied) {
      return res.status(400).json({ error: "Candidate is not part of the tiebreaker" });
    }

    try {
      const timestamp = Date.now();
      const candidateMask = maskCandidate(candidateId, election._id);
      const transactionHash = sha256(
        `tiebreak::${voter.blockchainHashId}::${candidateMask}::${election._id}::${timestamp}`
      );
      const block = await addBlock({
        type: "tiebreaker",
        transactionHash,
        voterHashId: voter.blockchainHashId,
        candidateMask,
        electionId: String(election._id),
        section: voter.section,
      });
      election.tiebreakerVotes.push({
        section: voter.section,
        candidate: candidateId,
        voterHashId: voter.blockchainHashId,
        transactionHash,
        blockIndex: block.index,
        timestamp: new Date(timestamp),
      });

      // After every rep has voted (or any candidate has a majority of the
      // 3-vote panel) try to decide the tiebreaker.
      const counts = {};
      for (const tv of election.tiebreakerVotes) {
        const k = String(tv.candidate);
        counts[k] = (counts[k] || 0) + 1;
      }
      const allRepsVoted =
        election.tiebreakerVotes.length >= REQUIRED_REP_SECTIONS.length;
      const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      const leader = entries[0];
      const runnerUp = entries[1];
      const decisive =
        leader && (!runnerUp || leader[1] > runnerUp[1]);

      if (decisive && (allRepsVoted || leader[1] > REQUIRED_REP_SECTIONS.length / 2)) {
        election.tiebreakerWinner = leader[0];
        election.tiebreakerActive = false;
      }
      await election.save();

      res.status(201).json({
        success: true,
        transactionHash,
        blockIndex: block.index,
        blockHash: block.hash,
        previousHash: block.previousHash,
        timestamp: block.timestamp,
        verified: true,
        tiebreaker: (await buildResultPayload(election)).tiebreaker,
      });
    } catch (err) {
      console.error("[tiebreak] error", err);
      res.status(500).json({ error: "Failed to record tiebreak vote" });
    }
  }
);

// Admin-only: create. Once an election is created its schedule is the only
// authority — there is intentionally no PATCH, no DELETE, no release toggle,
// and no pause/resume. The configured start/end times are immutable so
// nobody (admin included) can interrupt or short-circuit a live election.
router.post("/", verifyToken, requireRole("admin"), async (req, res) => {
  const { title, description, department, startTime, endTime } = req.body || {};
  if (!title || !startTime || !endTime) {
    return res.status(400).json({ error: "title, startTime and endTime required" });
  }
  if (new Date(endTime).getTime() <= new Date(startTime).getTime()) {
    return res.status(400).json({ error: "endTime must be after startTime" });
  }
  const e = await Election.create({ title, description, department, startTime, endTime });
  res.status(201).json(e);
});

export default router;
