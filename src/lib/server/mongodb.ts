// Server-only MongoDB driver connection helper with globalThis pooling.
// Never import this module from a Client Component.
// Always initialized lazily inside getCollections() so `next build` passes without env vars.

import { MongoClient, type Collection, type ObjectId } from 'mongodb';
import { getMongoDbName, getMongoUri } from '@/lib/server/env';
import type { DashboardState, HistoryCategory } from '@/types/dashboard';

export interface AppUserDoc {
  _id?: ObjectId;
  email: string;
  displayName: string;
  passwordHash: string;
  createdAt: Date;
  lastLoginAt: Date | null;
}

export interface DashboardStateDoc {
  _id?: ObjectId;
  userId: ObjectId;
  state: DashboardState;
  updatedAt: Date;
}

export interface ActivityHistoryDoc {
  _id?: ObjectId;
  userId: ObjectId;
  dateKey: string;
  category: HistoryCategory;
  title: string;
  details: string | null;
  createdAt: Date;
}

export interface DashboardCollections {
  users: Collection<AppUserDoc>;
  states: Collection<DashboardStateDoc>;
  history: Collection<ActivityHistoryDoc>;
}

interface GlobalMongoCache {
  __sde2027MongoClientPromise?: Promise<MongoClient>;
  __sde2027MongoIndexesReady?: boolean;
}

const globalForMongo = globalThis as typeof globalThis & GlobalMongoCache;

async function getMongoClient(): Promise<MongoClient> {
  if (!globalForMongo.__sde2027MongoClientPromise) {
    const uri = getMongoUri();
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
    });

    const connectPromise = client.connect().catch((error: unknown) => {
      // Clear cached promise so transient DNS/network errors do not poison future requests.
      globalForMongo.__sde2027MongoClientPromise = undefined;
      globalForMongo.__sde2027MongoIndexesReady = false;
      throw error;
    });

    globalForMongo.__sde2027MongoClientPromise = connectPromise;
  }

  return globalForMongo.__sde2027MongoClientPromise;
}

export async function getCollections(): Promise<DashboardCollections> {
  const client = await getMongoClient();
  const db = client.db(getMongoDbName());

  const users = db.collection<AppUserDoc>('app_users');
  const states = db.collection<DashboardStateDoc>('dashboard_states');
  const history = db.collection<ActivityHistoryDoc>('activity_history');

  if (!globalForMongo.__sde2027MongoIndexesReady) {
    await Promise.all([
      users.createIndex({ email: 1 }, { unique: true }),
      states.createIndex({ userId: 1 }, { unique: true }),
      history.createIndex({ userId: 1, createdAt: -1 }),
    ]);
    globalForMongo.__sde2027MongoIndexesReady = true;
  }

  return { users, states, history };
}
