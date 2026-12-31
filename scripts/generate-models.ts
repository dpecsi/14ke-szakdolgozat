import fs from "node:fs";
import path from "node:path";
import type { ColumnDescription } from "sequelize";
import { db } from "../data/db";

const MODELS_DIR = path.resolve(process.cwd(), "data/models");
const forceOverwrite = process.argv.includes("--force");

function pascalCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function camelCase(value: string): string {
  const pascal = pascalCase(value);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function singularize(value: string): string {
  const uncountable = new Set([
    "address",
    "class",
    "information",
    "news",
    "process",
    "series",
    "status",
  ]);
  if (uncountable.has(value.toLowerCase())) return value;
  if (/ies$/i.test(value)) return value.replace(/ies$/i, "y");
  if (/ses$/i.test(value)) return value.replace(/es$/i, "");
  if (/sses$/i.test(value)) return value.replace(/es$/i, "");
  if (/s$/i.test(value) && !/ss$/i.test(value)) return value.slice(0, -1);
  return value;
}

function tableNameToClass(tableName: string): string {
  return pascalCase(singularize(tableName));
}

function columnNameToProperty(columnName: string): string {
  return camelCase(columnName);
}

function modelFileName(tableName: string): string {
  return singularize(tableName)
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() + ".ts";
}

function normalizedType(type: string): string {
  return type.toUpperCase().replace(/\s+/g, "");
}

function dataTypeExpression(type: string): { expression: string; tsType: string } {
  const normalized = normalizedType(type);
  const lengthMatch = normalized.match(/^(?:VAR)?CHAR\((\d+)\)$/);

  if (normalized.startsWith("BIGINT")) return { expression: "DataType.BIGINT", tsType: "number" };
  if (normalized.startsWith("TINYINT")) return { expression: "DataType.TINYINT", tsType: "number" };
  if (normalized.startsWith("SMALLINT")) return { expression: "DataType.SMALLINT", tsType: "number" };
  if (normalized.startsWith("MEDIUMINT")) return { expression: "DataType.MEDIUMINT", tsType: "number" };
  if (normalized.startsWith("INTEGER") || normalized.startsWith("INT")) {
    return { expression: "DataType.INTEGER", tsType: "number" };
  }
  if (normalized.startsWith("FLOAT")) return { expression: "DataType.FLOAT", tsType: "number" };
  if (normalized.startsWith("DOUBLE")) return { expression: "DataType.DOUBLE", tsType: "number" };
  if (normalized.startsWith("DECIMAL") || normalized.startsWith("NUMERIC")) {
    return { expression: "DataType.DECIMAL", tsType: "string" };
  }
  if (normalized.startsWith("BOOLEAN") || normalized === "BOOL") {
    return { expression: "DataType.BOOLEAN", tsType: "boolean" };
  }
  if (normalized.startsWith("DATETIME") || normalized.startsWith("TIMESTAMP")) {
    return { expression: "DataType.DATE", tsType: "Date" };
  }
  if (normalized === "DATE") return { expression: "DataType.DATEONLY", tsType: "string" };
  if (normalized === "TIME") return { expression: "DataType.TIME", tsType: "string" };
  if (normalized.startsWith("JSON")) return { expression: "DataType.JSON", tsType: "unknown" };
  if (normalized.startsWith("UUID")) return { expression: "DataType.UUID", tsType: "string" };
  if (normalized.startsWith("ENUM")) return { expression: "DataType.ENUM", tsType: "string" };
  if (normalized.startsWith("TEXT") || normalized.startsWith("LONGTEXT") ||
      normalized.startsWith("MEDIUMTEXT") || normalized.startsWith("TINYTEXT")) {
    return { expression: "DataType.TEXT", tsType: "string" };
  }
  if (normalized.includes("BLOB") || normalized.startsWith("BINARY")) {
    return { expression: "DataType.BLOB", tsType: "Buffer" };
  }
  if (normalized.startsWith("CHAR") && lengthMatch) {
    return { expression: `DataType.CHAR(${lengthMatch[1]})`, tsType: "string" };
  }
  if (normalized.startsWith("VARCHAR")) {
    const match = normalized.match(/VARCHAR\((\d+)\)$/);
    return {
      expression: match ? `DataType.STRING(${match[1]})` : "DataType.STRING",
      tsType: "string",
    };
  }

  return { expression: "DataType.STRING", tsType: "string" };
}

function quoteString(value: string): string {
  return JSON.stringify(value);
}

function defaultValueExpression(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string") {
    if (/^(CURRENT_TIMESTAMP|NOW\(\)|CURRENT_DATE|CURRENT_TIME)$/i.test(value)) return undefined;
    return quoteString(value);
  }
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return undefined;
}

function columnOptions(
  columnName: string,
  propertyName: string,
  column: ColumnDescription,
): string | undefined {
  const options: string[] = [];
  const { expression } = dataTypeExpression(column.type);
  options.push(`type: ${expression}`);

  if (column.allowNull === false) options.push("allowNull: false");
  if ((column as ColumnDescription & { unique?: boolean }).unique) options.push("unique: true");
  if (columnName !== propertyName) options.push(`field: ${quoteString(columnName)}`);

  const defaultValue = defaultValueExpression(column.defaultValue);
  if (defaultValue !== undefined) options.push(`defaultValue: ${defaultValue}`);

  return options.length > 1 ? `{ ${options.join(", ")} }` : undefined;
}

function tableOptions(
  tableName: string,
  columns: Record<string, ColumnDescription>,
): string {
  const names = Object.keys(columns);
  const hasCreatedAt = names.some((name) => name === "createdAt" || name === "created_at");
  const hasUpdatedAt = names.some((name) => name === "updatedAt" || name === "updated_at");
  const hasDeletedAt = names.some((name) => name === "deletedAt" || name === "deleted_at");
  const options = [`tableName: ${quoteString(tableName)}`];

  if (!hasCreatedAt && !hasUpdatedAt) options.push("timestamps: false");
  if (hasDeletedAt) options.push("paranoid: true");

  const usesSnakeCase = names.some((name) => name.includes("_"));
  if (usesSnakeCase) options.push("underscored: true");

  return `{\n  ${options.join(",\n  ")},\n}`;
}

function generateModel(tableName: string, columns: Record<string, ColumnDescription>): string {
  const className = tableNameToClass(tableName);
  const lines: string[] = [
    'import { db as sequelize } from "@/data/db";',
    'import { AutoIncrement, Column, DataType, Model, PrimaryKey, Table } from "sequelize-typescript";',
    "",
    `@Table(${tableOptions(tableName, columns)})`,
    `export default class ${className} extends Model {`,
  ];

  for (const [columnName, column] of Object.entries(columns)) {
    const propertyName = columnNameToProperty(columnName);
    const { tsType } = dataTypeExpression(column.type);
    const allowOptional = column.allowNull !== false && !column.primaryKey;
    const typeName = allowOptional ? `${tsType} | null` : tsType;

    if (column.primaryKey) lines.push("  @PrimaryKey");
    if (column.autoIncrement) lines.push("  @AutoIncrement");

    const options = columnOptions(columnName, propertyName, column);
    if (options) {
      lines.push(`  @Column(${options})`);
    } else {
      lines.push("  @Column");
    }

    lines.push(`  declare ${propertyName}: ${typeName};`);
    lines.push("");
  }

  lines.push("}");
  lines.push("");
  lines.push(`sequelize.addModels([${className}]);`);
  lines.push("");

  return lines.join("\n");
}

async function getTableNames(): Promise<string[]> {
  const rawTables = await db.getQueryInterface().showAllTables();
  const names = rawTables
    .map((table) => {
      if (typeof table === "string") return table;
      if (table && typeof table === "object") {
        const record = table as Record<string, unknown>;
        return Object.values(record).find((value): value is string => typeof value === "string");
      }
      return undefined;
    })
    .filter((name): name is string => Boolean(name));

  return [...new Set(names)].sort((left, right) => left.localeCompare(right));
}

async function main(): Promise<void> {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  const tableNames = await getTableNames();

  if (tableNames.length === 0) {
    console.log("No tables found in the database.");
    return;
  }

  let generated = 0;
  let skipped = 0;

  for (const tableName of tableNames) {
    const columns = await db.getQueryInterface().describeTable(tableName);
    if (!columns || Object.keys(columns).length === 0) continue;

    const filePath = path.join(MODELS_DIR, modelFileName(tableName));
    if (fs.existsSync(filePath) && !forceOverwrite) {
      console.log(`Skipped existing model: ${path.relative(process.cwd(), filePath)}`);
      skipped++;
      continue;
    }

    fs.writeFileSync(filePath, generateModel(tableName, columns), "utf8");
    console.log(`Generated model: ${path.relative(process.cwd(), filePath)}`);
    generated++;
  }

  console.log(`Done. Generated: ${generated}, skipped: ${skipped}.`);
}

main()
  .finally(async () => {
    await db.close();
  })
  .catch((error) => {
    console.error("Model generation failed:", error);
    process.exitCode = 1;
  });
