import { Umzug, SequelizeStorage } from "umzug";
import { Options, Sequelize } from "sequelize";
import path from "path";
import fs from "fs";
import config from "./data/config.json" with { type: "json" };

const sequelize = new Sequelize(config as Options);
const migrations = path.join("data", "migrations");
export const migrator = new Umzug({
  migrations: {
    //glob: `${process.cwd()}/data/migrations/*.ts`,
    glob: ["*.ts", { cwd: path.join(process.cwd(), migrations) }],
  },
  context: sequelize,
  storage: new SequelizeStorage({
    sequelize,
  }),
  create: {
    folder: migrations,
    template: (filepath) => [[filepath, fs.readFileSync("data/migration-template.ts").toString()]],
  },
  logger: console,
});
export type Migration = typeof migrator._types.migration;
