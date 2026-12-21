import fs from "node:fs";
import path from "node:path";

const projectRoot = process.cwd();
const standaloneDir = path.join(projectRoot, ".next", "standalone");

fs.cpSync(path.join(projectRoot, "public"), path.join(standaloneDir, "public"), {
  recursive: true,
});

fs.cpSync(path.join(projectRoot, ".next", "static"), path.join(standaloneDir, ".next", "static"), {
  recursive: true,
});
