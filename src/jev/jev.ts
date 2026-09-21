// Minimal Jev (TypeSafe AI System One) client for Cloudflare Workers / Node 18+.
// Zero dependencies. Vendor this file into any repo; keep it in sync with push-jev/js/jev.ts.
//
//   const jev = new Jev(env.TYPESAFE_API_KEY);
//   const a = await jev.ask({ text }, { spam: noul("Is `text` spam?", "spam or bot", "genuine") });
//   a.spam.noul  // 0..1

export type NoulQ = { type: "noul"; instructions: unknown; criteria: { true: unknown; false: unknown } };
export type ChoiceQ = { type: "choice"; instructions: unknown; criteria: Record<string, unknown> };
export type ScoreQ = { type: "score"; instructions: unknown; criteria: unknown[] };
export type Question = NoulQ | ChoiceQ | ScoreQ;

export type NoulA = { type: "noul"; noul: number };
export type ChoiceA = { type: "choice"; choice: string; confidence: number; probabilities: Record<string, number> };
export type ScoreA = { type: "score"; score: number; confidence: number; legend: Record<string, string>; probabilities: Record<string, number> };
export type Answer = NoulA | ChoiceA | ScoreA;

export type JevResponse<Q extends Record<string, Question>> = {
  model: string;
  answers: { [K in keyof Q]: Q[K] extends NoulQ ? NoulA : Q[K] extends ChoiceQ ? ChoiceA : ScoreA };
  usage: { input_tokens: number; output_tokens: number };
};

export const noul = (instructions: unknown, yes: unknown, no: unknown): NoulQ =>
  ({ type: "noul", instructions, criteria: { true: yes, false: no } });
export const choice = (instructions: unknown, options: Record<string, unknown>): ChoiceQ =>
  ({ type: "choice", instructions, criteria: options });
export const score = (instructions: unknown, levels: unknown[]): ScoreQ =>
  ({ type: "score", instructions, criteria: levels });

export type JevOptions = { model?: string; endpoint?: string; timeoutMs?: number; retries?: number };

export class Jev {
  private apiKey: string;
  private opts: JevOptions;
  // Explicit fields, not constructor parameter properties: Node's type stripping rejects those.
  constructor(apiKey: string, opts: JevOptions = {}) {
    if (!apiKey) throw new Error("Jev: TYPESAFE_API_KEY missing");
    this.apiKey = apiKey;
    this.opts = opts;
  }

  async ask<Q extends Record<string, Question>>(state: unknown, questions: Q): Promise<JevResponse<Q>> {
    const { model = "jev-latest", endpoint = "https://api.typesafe.ai/v1/systemone", timeoutMs = 20000, retries = 2 } = this.opts;
    let lastErr: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), timeoutMs);
      try {
        const r = await fetch(endpoint, {
          method: "POST",
          headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model, state, questions }),
          signal: ctl.signal,
        });
        if (r.status === 429 || r.status >= 500) throw new Error(`jev ${r.status}`);
        if (!r.ok) throw Object.assign(new Error(`jev ${r.status}: ${await r.text()}`), { fatal: true });
        return (await r.json()) as JevResponse<Q>;
      } catch (e: any) {
        lastErr = e;
        if (e?.fatal || attempt === retries) break;
        await new Promise((res) => setTimeout(res, 300 * 2 ** attempt));
      } finally {
        clearTimeout(t);
      }
    }
    throw lastErr;
  }
}

/** Load a pack from packs/*.json (import it) and run it. */
export async function runPack<Q extends Record<string, Question>>(jev: Jev, pack: { questions: Q }, state: unknown) {
  return jev.ask(state, pack.questions);
}
