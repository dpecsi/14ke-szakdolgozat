import fs from "node:fs";
import path from "node:path";

const MODELS_DIR = path.resolve("./data/models"); // Adjust to your models folder
const OUTPUT_FILE = path.resolve("./data/types-generated.ts");

// Read all .ts files in the models directory (excluding index.ts and test/d.ts files)
const files = fs
  .readdirSync(MODELS_DIR)
  .filter((file) => file.endsWith(".ts") && file !== "index.ts" && !file.endsWith(".d.ts"));

const exportsList: string[] = [];

for (const file of files) {
  const filePath = path.join(MODELS_DIR, file);
  const content = fs.readFileSync(filePath, "utf-8");

  // Match `export class User extends Model` or `class User extends Model`
  const classMatches = [...content.matchAll(/class\s+([A-Za-z0-9_]+)\s+extends\s+Model\b/g)];

  for (const match of classMatches) {
    const className = match[1];
    const importPath = path
      .relative(path.dirname(OUTPUT_FILE), filePath)
      .replace(/\.ts$/, "")
      .replace(/\\/g, "/"); // Normalize Windows paths

    const normalizedImport = importPath.startsWith(".") ? importPath : `./${importPath}`;

    exportsList.push(
      `import type ${className}Model from '${normalizedImport}';\n` +
        `export type ${className} = ModelFields<${className}Model>;`,
    );
  }
}

const output = `// AUTO-GENERATED - DO NOT EDIT
// To update, run 'npm run generate:types'
import type { Model } from 'sequelize';

type ModelFields<T, Base = Model> = {
  -readonly [K in keyof T as K extends keyof Base | symbol
    ? never
    : T[K] extends (...args: any[]) => any
      ? never
      : K]: T[K];
} & {};

${exportsList.join("\n\n")}
`;

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(OUTPUT_FILE, output);

console.log(`Generated ${exportsList.length} model types in ${OUTPUT_FILE}`);
