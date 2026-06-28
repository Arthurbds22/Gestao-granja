import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient, type Collection } from 'mongodb';
import type { Database } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedCandidates = [
  path.resolve(process.cwd(), 'database/data.json'),
  path.resolve(process.cwd(), '../database/data.json'),
  path.resolve(__dirname, '../../database/data.json'),
];
const defaultDatabaseFile = seedCandidates[0];
const databaseFile = path.resolve(process.cwd(), process.env.DATABASE_FILE || defaultDatabaseFile);
const mongoUri = process.env.MONGODB_URI;
const mongoDbName = process.env.MONGODB_DB || 'gestao_granja';
const mongoStateId = 'app-state';

let cache: Database | null = null;
let mongoClient: MongoClient | null = null;
let mongoCollection: Collection<{ _id: string; data: Database }> | null = null;

async function findSeedFile() {
  for (const candidate of seedCandidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // Try next location. Dev and Docker use different working directories.
    }
  }
  throw new Error('Arquivo database/data.json nao encontrado para seed inicial.');
}

async function readSeed(): Promise<Database> {
  const seedFile = await findSeedFile();
  const seed = await fs.readFile(seedFile, 'utf-8');
  return JSON.parse(seed) as Database;
}

async function ensureDatabaseFile() {
  await fs.mkdir(path.dirname(databaseFile), { recursive: true });
  try {
    await fs.access(databaseFile);
  } catch {
    const seed = await readSeed();
    await fs.writeFile(databaseFile, JSON.stringify(seed, null, 2), 'utf-8');
  }
}

async function getMongoCollection() {
  if (!mongoUri) return null;
  if (mongoCollection) return mongoCollection;

  mongoClient = new MongoClient(mongoUri);
  await mongoClient.connect();
  mongoCollection = mongoClient
    .db(mongoDbName)
    .collection<{ _id: string; data: Database }>('app_state');

  const existing = await mongoCollection.findOne({ _id: mongoStateId });
  if (!existing) {
    const seed = await readSeed();
    await mongoCollection.insertOne({ _id: mongoStateId, data: seed });
  }

  return mongoCollection;
}

export async function readDb(): Promise<Database> {
  if (cache) return cache;

  const collection = await getMongoCollection();
  if (collection) {
    const record = await collection.findOne({ _id: mongoStateId });
    if (!record) throw new Error('Estado inicial nao encontrado no MongoDB.');
    cache = record.data;
    return cache;
  }

  await ensureDatabaseFile();
  const raw = await fs.readFile(databaseFile, 'utf-8');
  cache = JSON.parse(raw) as Database;
  return cache;
}

export async function writeDb(next: Database): Promise<Database> {
  cache = next;

  const collection = await getMongoCollection();
  if (collection) {
    await collection.updateOne(
      { _id: mongoStateId },
      { $set: { data: next } },
      { upsert: true },
    );
    return next;
  }

  await fs.writeFile(databaseFile, JSON.stringify(next, null, 2), 'utf-8');
  return next;
}

export async function updateDb(mutator: (db: Database) => void): Promise<Database> {
  const current = await readDb();
  const next = structuredClone(current);
  mutator(next);
  return writeDb(next);
}

export function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

process.once('SIGINT', async () => {
  await mongoClient?.close();
  process.exit(0);
});

process.once('SIGTERM', async () => {
  await mongoClient?.close();
  process.exit(0);
});