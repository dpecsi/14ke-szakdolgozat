import { Umzug, SequelizeStorage } from "umzug";
import { Sequelize } from "sequelize";
import path from "path";
import fs from "fs";
const sequelize = new Sequelize({
  storage: path.join(process.cwd(), "data", "data.db"),
  dialect: "sqlite",
});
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
