import { consistencyResultSchema } from "@shared/schema";

export interface IStorage {
  // Add any persistence methods if needed later
}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
