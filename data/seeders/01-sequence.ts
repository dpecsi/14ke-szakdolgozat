import db from "@/data/db";
import TicketSequence from "@/data/models/sequence";
import { TicketSequence as SequenceType } from "@/data/types-generated";

const sequences: SequenceType[] = [
  { year: 2024, last_id: 53 },
  { year: 2025, last_id: 69 },
  { year: 2026, last_id: 25 },
];

let pendingSeed: Promise<void> | undefined;

async function runSeed(): Promise<void> {
  const transaction = await db.transaction();
  try {
    for (const seq of sequences) {
      await TicketSequence.findOrCreate({
        where: {
          year: seq.year,
        },
        defaults: seq,
        transaction,
      });
    }
    await transaction.commit();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

export function seed(): Promise<void> {
  pendingSeed ??= runSeed().catch((error: unknown) => {
    pendingSeed = undefined;
    throw error;
  });
  return pendingSeed;
}
