import { levels } from "../src/content/levels";
import { solve as solveLevel } from "../src/engine/solver";
import { createState, replay, validateLevel } from "../src/engine/rules";

if (levels.length < 30) throw new Error(`Expected 30 levels, got ${levels.length}`);
for (const level of levels) {
  validateLevel(level);
  const result = solveLevel(createState(level));
  if (result.status !== "solved" || !replay(level, result.sequence).completed) throw new Error(`Invalid certificate: ${level.id}`);
}
console.log(`Validated ${levels.length} levels and their removal certificates.`);
