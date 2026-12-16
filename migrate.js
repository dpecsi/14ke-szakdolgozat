require("ts-node/register");
const { migrator, setup } = require("./umzug");
if (process.argv[2] && process.argv[2].toLowerCase() == "setup") {
  setup();
  return;
}
if (require.main === module) {
  migrator.runAsCLI();
}
