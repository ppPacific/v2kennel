// src/lib/prisma.ts
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from '../../prisma/schema.d.ts';
import contractJson from '../../prisma/schema.json' with { type: 'json' };

const contract = contractFromJson<Contract>(contractJson);

const globalForPrisma = globalThis as unknown as {
    db: ReturnType<typeof createDb> | undefined;
};

function createDb() {
    return postgres({
        contract,
        url: process.env.DATABASE_URL!,
    });
}

export const db = globalForPrisma.db ?? createDb();

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.db = db;
}
