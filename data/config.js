require("dotenv").config();

let config = {};

config.dialect = process.env.DATABASE_DIALECT;

if (config.dialect === "sqlite") {
  config.storage = process.env.DATABASE_URL;
} else if (config.dialect === "mariadb") {
  let port = process.env.DATABASE_PORT || "3306";
  config.host = process.env.DATABASE_URL;
  config.port =
    Number.isNaN(Number(port)) || !Number.isSafeInteger(Number(port)) ? undefined : Number(port);
  config.database = process.env.DATABASE_NAME;
  config.username = process.env.DATABASE_USERNAME;
  config.password = process.env.DATABASE_PASSWORD;
} else {
  throw new Error(`Invalid database dialect: ${config.dialect}`);
}
const cfg = config;
module.exports = cfg;
