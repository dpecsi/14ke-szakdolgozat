import { db as sequelize } from "@/data/db";
import { AutoIncrement, Column, DataType, Model, PrimaryKey, Table } from "sequelize-typescript";

@Table({
  tableName: "Users",
  deletedAt: false,
})
export default class User extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column
  declare id?: number;

  @Column
  declare firstName?: string;

  @Column
  declare lastName?: string;

  @Column
  declare email?: string;

  declare createdAt?: Date;
  declare updatedAt?: Date;
  declare deletedAt: never;
  declare version: never;
}

sequelize.addModels([User]);
