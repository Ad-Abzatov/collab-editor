import { LeveldbPersistence } from "y-leveldb";

const storagePath = process.env.STORAGE_PATH ?? './storage';
export const persistence = new LeveldbPersistence(storagePath);
