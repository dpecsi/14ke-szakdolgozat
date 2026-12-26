import "reflect-metadata";
import { SequelizeOptions, Sequelize } from "sequelize-typescript";
import config from "./config";

export async function isConnectionOpen(sequelize: Sequelize) {
  try {
    await sequelize.authenticate();
    return true; // Connection is open and healthy
  } catch (error) {
    // Throws "ConnectionManager.getConnection was called after the connection manager was closed!"
    // or a network/database error if unreachable
    return false;
  }
}

const createDb = () => new Sequelize(config as SequelizeOptions);

const globalForDb = globalThis as unknown as { db?: Sequelize };
if (!globalForDb.db || !isConnectionOpen(globalForDb.db)) {
  globalForDb.db = createDb();
}

export const db = globalForDb.db;
export default db;
