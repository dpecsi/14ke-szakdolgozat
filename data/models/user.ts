import { db as sequelize } from "@/data/db";
import { DataTypes, Model } from "sequelize";

export default class User extends Model {
  declare id?: number;
  declare firstName?: string;
  declare lastName?: string;
  declare email?: string;
}
User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    firstName: {
      type: new DataTypes.STRING(),
    },
    lastName: {
      type: new DataTypes.STRING(),
    },
    email: {
      type: new DataTypes.STRING(),
    },
  },
  {
    sequelize, // passing the `sequelize` instance is required
    tableName: "users",
  },
);
