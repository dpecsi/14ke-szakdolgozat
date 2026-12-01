require("ts-node/register");
const { migrator } = require("./umzug");
if (process.argv[2] && process.argv[2].toLowerCase() == "setup") {
  migrator.options.context.sync();
  console.log("DB setup");
  return;
}
if (require.main === module) {
  migrator.runAsCLI();
}
