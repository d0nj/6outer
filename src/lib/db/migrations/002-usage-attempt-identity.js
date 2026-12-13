export default {
  version: 2,
  name: "usage-attempt-identity",
  up(db) {
    const exists = db.get(`SELECT name FROM sqlite_master WHERE type='table' AND name='usageHistory'`);
    if (!exists) return;
    const cols = new Set(db.all(`PRAGMA table_info(usageHistory)`).map((r) => r.name));
    if (!cols.has("requestId")) db.exec(`ALTER TABLE usageHistory ADD COLUMN requestId TEXT`);
    if (!cols.has("attemptId")) db.exec(`ALTER TABLE usageHistory ADD COLUMN attemptId TEXT`);
    if (!cols.has("unpriced")) db.exec(`ALTER TABLE usageHistory ADD COLUMN unpriced INTEGER DEFAULT 0`);
    const dup = db.get(`SELECT attemptId FROM usageHistory WHERE attemptId IS NOT NULL GROUP BY attemptId HAVING COUNT(*) > 1 LIMIT 1`);
    if (!dup) db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_uh_attempt_unique ON usageHistory(attemptId) WHERE attemptId IS NOT NULL`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_uh_request ON usageHistory(requestId)`);
  },
};
