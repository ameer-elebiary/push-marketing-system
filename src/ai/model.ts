import type { Env } from "../types";
import { callClaude } from "./claude";
import { callWorkersAI } from "./workersai";

// src/ai/model.ts
export function makeModelFn(env: Env) {
  if (env.ANTHROPIC_API_KEY && env.ANTHROPIC_API_KEY.length > 0) {
    return (system, user) => callClaude({ apiKey: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL, system, user });
  }
  return (system, user) => callWorkersAI(env.AI, env.WORKERS_AI_MODEL, system, user);
}
