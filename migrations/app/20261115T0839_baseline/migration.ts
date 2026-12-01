#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/c98f9e4c7de796f68a4639081cf729b052c63cff8a6c70938b32201953c14efa/contract';
import endContract from '../../snapshots/c98f9e4c7de796f68a4639081cf729b052c63cff8a6c70938b32201953c14efa/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  createCollection,
  createIndex,
} from '@prisma/orm-mongo/target/migration';

class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createCollection('users', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'int' },
              createdAt: { bsonType: 'date' },
              name: { bsonType: 'string' },
              updatedAt: { bsonType: 'date' },
              username: { bsonType: 'string' },
            },
            required: ['_id', 'createdAt', 'name', 'updatedAt', 'username'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createIndex('users', [{ direction: 1, field: 'username' }], {
        name: 'username_1',
        unique: true,
      }),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
