#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/c98f9e4c7de796f68a4639081cf729b052c63cff8a6c70938b32201953c14efa/contract';
import startContract from '../../snapshots/c98f9e4c7de796f68a4639081cf729b052c63cff8a6c70938b32201953c14efa/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/cb04626d1fc5a77e99db26bb96b16de3e8d56eb8fa29c61a136258bdc871eacc/contract';
import endContract from '../../snapshots/cb04626d1fc5a77e99db26bb96b16de3e8d56eb8fa29c61a136258bdc871eacc/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, collMod } from '@prisma/orm-mongo/target/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      collMod(
        'users',
        {
          validator: {
            $jsonSchema: {
              additionalProperties: false,
              bsonType: 'object',
              properties: {
                _id: { bsonType: 'objectId' },
                createdAt: { bsonType: 'date' },
                email: { bsonType: ['null', 'string'] },
                name: { bsonType: 'string' },
                updatedAt: { bsonType: ['null', 'date'] },
                username: { bsonType: 'string' },
              },
              required: ['_id', 'createdAt', 'name', 'username'],
            },
          },
          validationLevel: 'strict',
          validationAction: 'error',
        },
        {
          id: 'validator.users.update',
          label: 'Update validator on users (changed: _id, updatedAt; added: email)',
          operationClass: 'widening',
        },
      ),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
