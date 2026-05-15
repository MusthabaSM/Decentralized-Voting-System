import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";
import bcrypt from "bcryptjs";
import { Voter } from "../models/Voter.js";
import { voterHashId } from "./hash.js";

// Read the CSV at `csvPath` and upsert one Voter document per row. Idempotent:
// rerunning won't create duplicates or overwrite existing password hashes.
export async function importVotersFromCSV(csvPath) {
  const absolute = path.resolve(csvPath);
  if (!fs.existsSync(absolute)) {
    console.warn(`[csv] Not found: ${absolute} - skipping voter import`);
    return { inserted: 0, skipped: 0 };
  }
  const raw = fs.readFileSync(absolute, "utf8");
  const rows = parse(raw, { columns: true, skip_empty_lines: true, trim: true });
  const defaultPassword = process.env.DEFAULT_VOTER_PASSWORD || "student123";
  const sharedHash = await bcrypt.hash(defaultPassword, 10);

  let inserted = 0;
  let skipped = 0;
  for (const row of rows) {
    const registerNumber = row["Registration Number"] || row["RegisterNumber"];
    if (!registerNumber) continue;
    const exists = await Voter.findOne({ registerNumber });
    if (exists) {
      skipped += 1;
      continue;
    }
    const blockchainHashId = voterHashId(registerNumber, "votechain-2025");
    const voterId = `VC-${registerNumber.slice(-6)}`;
    await Voter.create({
      name: row["Name"] || "Unknown",
      registerNumber,
      department: row["Department"] || "",
      section: row["Section"] || "",
      year: row["Year"] || "",
      semester: row["Semester"] || "",
      email: row["Email"] || "",
      contactNumber: row["Contact Number"] || "",
      voterId,
      blockchainHashId,
      passwordHash: sharedHash,
      hasVoted: false,
    });
    inserted += 1;
  }
  return { inserted, skipped };
}
