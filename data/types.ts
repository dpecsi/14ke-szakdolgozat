// AUTO-GENERATED - DO NOT EDIT
// To update, run 'npm run generate:types'
import type { Model } from "sequelize";

type ModelFields<T, Base = Model> = {
  -readonly [
    K in keyof T as K extends keyof Base | symbol
      ? never
      : T[K] extends (...args: any[]) => any
        ? never
        : K
  ]: T[K];
} & {};

import type TicketSequenceModel from "./models/01-sequence";
export type TicketSequence = ModelFields<TicketSequenceModel>;

import type UserModel from "./models/user";
export type User = ModelFields<UserModel>;
