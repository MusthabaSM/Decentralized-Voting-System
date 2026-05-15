import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import { Admin } from "./models/Admin.js";
import { Election } from "./models/Election.js";
import { Candidate } from "./models/Candidate.js";
import { Voter } from "./models/Voter.js";
import { importVotersFromCSV } from "./utils/csvImporter.js";
import { ensureGenesis } from "./blockchain/chain.js";

// Pick one section rep per (department, section). Idempotent: skip sections
// that already have a rep. We deterministically pick the lowest registerNumber
// so the same student is always the rep across reseeds.
async function ensureSectionReps(department = "IT") {
  const sections = await Voter.distinct("section", { department });
  const reps = [];
  for (const section of sections) {
    const existing = await Voter.findOne({ department, section, isSectionRep: true });
    if (existing) {
      reps.push(existing);
      continue;
    }
    const pick = await Voter.findOne({ department, section }).sort({ registerNumber: 1 });
    if (!pick) continue;
    pick.isSectionRep = true;
    await pick.save();
    reps.push(pick);
  }
  if (reps.length) {
    console.log(
      `[seed] Section reps for ${department}: ` +
        reps
          .map((r) => `${r.section}=${r.registerNumber} (${r.name})`)
          .join(", ")
    );
  }
}

export async function runSeed() {
  // 1. Ensure default admin
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const existing = await Admin.findOne({ username });
  if (!existing) {
    await Admin.create({
      username,
      passwordHash: await bcrypt.hash(password, 10),
    });
    console.log(`[seed] Created default admin "${username}" / "${password}"`);
  }

  // 2. Import voters from CSV
  const { inserted, skipped } = await importVotersFromCSV(
    process.env.CSV_PATH || "./data/students.csv"
  );
  console.log(`[seed] Voters: ${inserted} inserted, ${skipped} already existed`);

  // 3. Designate section reps (one per section) for the IT department
  await ensureSectionReps("IT");

  // 4. Ensure genesis block
  await ensureGenesis();
  console.log("[seed] Genesis block ready");

  // 5. Create a default election + a few candidates if none exist
  const existingElection = await Election.findOne();
  if (!existingElection) {
    const now = new Date();
    const end = new Date(now.getTime() + 6 * 60 * 60 * 1000); // 6 hours
    const election = await Election.create({
      title: "Department Representative Election 2025",
      description:
        "Vote for your IT department representative. Results are sealed by the blockchain and revealed automatically when the election window closes.",
      department: "IT",
      startTime: now,
      endTime: end,
    });
    await Candidate.insertMany([
      {
        election: election._id,
        name: "Arun Kumar",
        registerNumber: "61781922106010",
        department: "IT",
        section: "A",
        position: "Department Representative",
        manifesto: "Modern labs, weekly tech talks, and stronger placement prep.",
      },
      {
        election: election._id,
        name: "Divya Priya",
        registerNumber: "61781922106025",
        department: "IT",
        section: "A",
        position: "Department Representative",
        manifesto: "Open-source mentorship circles and a year-round hackathon track.",
      },
      {
        election: election._id,
        name: "Karthik R",
        registerNumber: "61781922106040",
        department: "IT",
        section: "B",
        position: "Department Representative",
        manifesto: "Transparent grievance redressal and a peer-led wellness program.",
      },
    ]);
    console.log("[seed] Seeded a default election with 3 candidates");
  }
}

// Run as a standalone script when invoked via `npm run seed`
if (import.meta.url === `file://${process.argv[1]}`) {
  connectDB(process.env.MONGO_URI)
    .then(runSeed)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
