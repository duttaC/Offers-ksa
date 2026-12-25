import fs from "node:fs";
import path from "node:path";

export const DATA_DIR = path.join(process.cwd(), "data");
export const DB_PATH = path.join(DATA_DIR, "db.json");

export function emptyDb() {
  return {
    meta: {
      city: "Jeddah",
      timezone: "Asia/Riyadh",
      lastRunAt: null,
      lastRunStatus: "never",
      nextScheduledRun: null,
    },
    merchants: [],
    offers: [],
    discoveredHandles: [],
    submittedItems: [],
    ingestionRuns: [],
    adapterStatuses: [],
  };
}

export function loadDb() {
  try {
    if (!fs.existsSync(DB_PATH)) return emptyDb();
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return { ...emptyDb(), ...parsed };
  } catch {
    return emptyDb();
  }
}

export function saveDb(db) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_PATH);
}
