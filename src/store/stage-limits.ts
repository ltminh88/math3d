// Shared stage cap (expansion Phase 0): how many stage-star entries a level
// may carry — in delta validation, in save codes, and in the stage gate.
// Old stages 1–8 plus the appended per-unit stages: CEC grows to 49, Look
// to 52, so 64 leaves room for both books with headroom. One constant so
// the three places can never drift apart again.
export const MAX_STAGES = 64;
