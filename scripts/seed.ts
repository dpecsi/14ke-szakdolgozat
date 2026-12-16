import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const MODELS_DIR = path.resolve("./data/seeders");

const files = fs
  .readdirSync(MODELS_DIR)
  .filter((file) => file.endsWith(".ts") && file !== "index.ts" && !file.endsWith(".d.ts"))
  .sort();

async function runSeeders() {
  for (const file of files) {
    const seeder = await import(pathToFileURL(path.join(MODELS_DIR, file)).href);
    if (typeof seeder.seed !== "function") {
      throw new Error(`Seeder "${file}" must export a seed() function`);
    }

    await seeder.seed();
  }
}

runSeeders().catch((error: unknown) => {
  console.error("Failed to run database seeders:", error);
  process.exitCode = 1;
});
