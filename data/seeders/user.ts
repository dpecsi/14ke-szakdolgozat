import db from "@/data/db";
import User from "@/data/models/user";
import { User as UserType } from "@/data/types-generated";

const users: UserType[] = [
  { email: "alice@example.com", firstName: "Alice", lastName: "Anders" },
  { email: "bob@example.com", firstName: "Bob", lastName: "Biggs" },
  { email: "carol@example.com", firstName: "Carol", lastName: "Vorderman" },
];

let pendingSeed: Promise<void> | undefined;

async function runSeed(): Promise<void> {
  const transaction = await db.transaction();
  try {
    for (const user of users) {
      await User.findOrCreate({
        where: {
          email: user.email,
        },
        defaults: user,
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
