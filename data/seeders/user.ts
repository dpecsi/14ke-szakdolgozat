import User from "@/data/models/user";
import { User as UserType } from "@/data/types";

const users: UserType[] = [
  { email: "alice@example.com", firstName: "Alice", lastName: "Anders" },
  { email: "bob@example.com", firstName: "Bob", lastName: "Biggs" },
  { email: "carol@example.com", firstName: "Carol", lastName: "Vorderman" },
];

let pendingSeed: Promise<void> | undefined;

async function runSeed(): Promise<void> {
  for (const user of users) {
    await User.findOrCreate({
      where: {
        email: user.email,
      },
      defaults: user,
    });
  }
}

export function seed(): Promise<void> {
  pendingSeed ??= runSeed().catch((error: unknown) => {
    pendingSeed = undefined;
    throw error;
  });
  return pendingSeed;
}
