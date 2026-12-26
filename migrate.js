require("ts-node/register");
const { migrator, setup } = require("./umzug");
if (process.argv[2] && process.argv[2].toLowerCase() == "setup") {
  setup();
  return;
}
if (process.argv[2] && process.argv[2].toLowerCase() == "create") {
  if (process.argv[4] && !process.argv[4].toLowerCase().endsWith(".ts")) process.argv[4] += ".ts";
}
if (require.main === module) {
  migrator.runAsCLI();
}
