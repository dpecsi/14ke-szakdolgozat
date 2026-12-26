import { db as sequelize } from "@/data/db";
import { Transaction } from "sequelize";
import { AutoIncrement, Column, DataType, Model, PrimaryKey, Table } from "sequelize-typescript";

@Table({
  tableName: "TicketSequences",
  timestamps: false,
})
export default class TicketSequence extends Model {
  @PrimaryKey
  @Column
  declare year?: number;

  @Column({ defaultValue: 0, allowNull: false })
  declare last_id: number;

  declare createdAt: never;
  declare updatedAt: never;
  declare deletedAt: never;
  declare version: never;
  declare id: never;

  static async getNext(year: number): Promise<number> {
    let next: number = 0;
    const transaction = await sequelize.transaction();
    try {
      const [sequence] = await TicketSequence.findOrCreate({
        where: {
          year,
        },
        defaults: {
          year,
        },
        transaction,
        lock: Transaction.LOCK.UPDATE,
      });
      next = sequence.last_id + 1;
      await sequence.update({ last_id: next }, { transaction });
      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      console.error(err);
      throw err;
    }
    return next;
  }
}

sequelize.addModels([TicketSequence]);
