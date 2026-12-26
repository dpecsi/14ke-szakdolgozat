import { DataTypes } from "sequelize";
import { Migration } from "@/umzug";

export const up: Migration = async ({ context: sequelize }) => {
  const queryInterface = sequelize.getQueryInterface();
  await queryInterface.createTable("TicketSequences", {
    year: {
      allowNull: false,
      primaryKey: true,
      type: DataTypes.INTEGER,
    },
    last_id: {
      allowNull: false,
      defaultValue: 0,
      type: DataTypes.INTEGER,
    },
  });
};
export const down: Migration = async ({ context: sequelize }) => {
  const queryInterface = sequelize.getQueryInterface();
  await queryInterface.dropTable("TicketSequences");
};
