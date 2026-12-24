# Plan: "Ask Astromihira" chat

Status: **C1 built** (2026-12-17, decision D21). C2–C4 wait for the owner's decisions in §6 (house-facing rule: decided, common rasi rule).

## 1. What the user gets

A chat box on a new **Ask** page (and later a small button on every page). People type questions in English or Telugu (later Hindi, Kannada, Tamil), for example:

- "Which facing house suits me?" / "నా ఇంటికి ఏ దిక్కు ముఖం మంచిది?"
- "Is today good for me?" · "What is Rahu kalam today in Vijayawada?"
- "What is my star and rasi?" · "Which dasa am I running?"
- "Do Ravi and Lakshmi match?" (two saved profiles)
- "What lagnam is running now?"

Every answer shows **how it was worked out** ("Your star is Anuradha, rasi Vruschikam → North is favourable") and **links to the full page** (Panchangam, Your Day Today, Chart, Match).

Questions we have no tool for get an honest "I can't answer that yet", with the list of what it can answer. It never guesses.

## 2. The rule it is built on (requirements §7, N1–N2)

**The engine computes; the AI only understands the question and words the answer.**

```
 user question ──► AI picks a tool ──► our server runs the tool ──► engine computes
                    (no birth data)      (birth data stays here)      (same code as the site)
                                                   │
 answer on screen ◄── checker ◄── AI words the answer from the tool result only
                        │
                        └── if the AI said anything not in the result: use the fixed template answer instead
```

1. **The AI never sees birth details.** Tools take a profile id ("me", "Lakshmi") or a city and date. The server looks up the date, time and place and calls the engine. Tool results carry only derived facts (star, rasi, times, direction), never the date, time or place of birth.
2. **The AI never invents.** A server-side checker compares every rasi, nakshatram, graha, direction, time and number in the reply with the tool result. Anything new → retry once → fall back to the fixed template answer (N2).
3. **Every tool has a fixed template answer** that works with the AI switched off. So the feature still works if the AI is down, over budget, or not yet approved.

## 3. Tools (first set)

| Tool | Answers | Built from | New work? |
|---|---|---|---|
| `my_basics` | star, pada, rasi, lagnam, current dasa/bhukti | chart engine (read-only vendor) | none |
| `day_for_me` | Tarabalam, Chandrabalam, day verdict, times to avoid | `/v1/today` | none |
| `panchang_day` | tithi, star, yogam, karanam, Rahu kalam etc. for a city and date | `panchang.py` | none |
| `lagnam_now` | running lagnam and the day's lagnam table | `panchang.py` (D20) | none |
| `match` | porutham score and each koota | compatibility engine (read-only vendor) | none |
| `house_facing` | favourable house facing (direction) | **new rule table** | **needs owner decision (§6)** |
| `cannot_answer` | polite "not yet" with the list above | — | none |

Questions that fall under the ethics rules (§8: death, longevity, illness as certainty, "no marriage", divorce, caste and so on) are stopped **before** the AI is called (keyword and classifier check) and again **after** (checker on the reply). The answer is a fixed, kind refusal.

Out of scope stays out of scope: Western astrology, tarot, numerology, KP, Jaimini, Lal Kitab, muhurtam selection (requirements line 319).

## 4. How it is built

**Where:** a new Next.js route `POST /api/ask` in `apps/web`, next to the existing API routes. It reuses `guard.ts` (same-origin check, database rate limits), `session.ts` (who is signed in) and `profiles.ts` (decrypting saved profiles).

**AI calls (if Claude is chosen, G4):**
- Official SDK `@anthropic-ai/sdk`, server side only. The key lives in the server's environment (`ANTHROPIC_API_KEY`), never in the browser or in git.
- Tool use with `strict: true` schemas; the model picks the tool itself (`tool_choice: auto`).
- The fixed system prompt and the tool list are **prompt-cached**, so repeat questions pay about a tenth for that part.
- Replies **stream** into the chat box.
- Short memory: the last ~10 turns of the conversation, kept in the browser and sent with each question. Nothing is stored on the server by default.

**Who can use it:**
- Signed-in users: their saved profiles ("me", "Amma", …).
- Guests: the details they typed in this browser tab (as Your Day Today works now). The server computes from them; the AI still never sees them.

**Limits (requirements §10.4):** per user and per IP per day, kept in the database, plus a monthly spend cap in the AI provider's console. Questions longer than 500 characters are refused.

## 5. Cost estimate (Claude, December 2026 prices)

Each question is two AI calls (pick the tool, then word the answer): about 8,000 tokens in, three quarters of them cached, and 400–1,000 tokens out including the model's thinking.

| Model | Price per million tokens (input / output) | One question | 1,000 questions a day for a month |
|---|---|---|---|
| Claude Opus 5.5 (most capable) | $4 / $20 | about 1.5–3 US cents | about $450–900 |
| Claude Sonnet 5.5 | $2 / $10 | about 0.8–1.5 cents | about $240–450 |
| Claude Haiku 5.5 (cheapest) | $0.10 / $0.50 | about 0.05–0.1 cent | about $15–30 |

These are estimates; real numbers come from the test phase (C3). Because the AI only picks a tool and words a short answer, a small model may be enough. The test set decides that, not a guess.

## 6. Decisions the owner must make first

1. **G4: AI provider and model.** Recommendation: Claude, through Anthropic's API. Start testing with Opus 5.5 and also measure Haiku 5.5 on the same test set; choose by the results and the budget.
2. **Monthly budget** and the per-user daily limit (suggested: 20 questions a day for signed-in users, 5 for guests).
3. **House facing rule.** The common Telugu rule by janma rasi:
   Mesham, Simham, Dhanussu → East · Vrushabham, Kanya, Makaram → South · Mithunam, Tula, Kumbham → West · Karkatakam, Vruschikam, Meenam → North.
   This is not in the read-only engine (the same table there is used only for the spouse's direction). Confirm this rule, or name the book or astrologer to follow. Measurement-based Vastu (*Aayadi*) is a later step.
4. **Storing chats.** Suggested: not stored on the server. Option later: signed-in users can save a chat, encrypted like profiles.
5. **Phase order.** CLAUDE.md puts narration in Phase 4. This chat is the first piece of it, built ahead of the full narration layer; record that as D21.

## 7. Steps

| Step | What | Needs AI key? | Done when |
|---|---|---|---|
| **C1** | Tools + template answers + Ask page with suggested questions (tap a question, get the template answer). House facing tool once rule is confirmed. | No | Works for all 6 tools in English and Telugu; engine tests, typecheck, build green |
| **C2** | `/api/ask` with the AI: tool choice, streamed reply, checker, ethics filter, rate limits and spend cap | Yes | Checker rejects invented facts in tests; AI-off mode still answers |
| **C3** | Test set: about 150 questions (English, Telugu, mixed Tenglish, misspellings) with the expected tool, plus 40 questions that must be refused. Measure routing accuracy, invented facts (must be 0), refusals, cost per question, for each candidate model | Yes (small spend, owner approves first) | ≥ 95% right tool, 0 invented facts, 100% of must-refuse refused |
| **C4** | Open to testers on the shared link, watch costs and wrong answers, then decide on launch | Yes | Owner sign-off |

C1 is useful on its own and costs nothing to run: people can already ask the common questions by tapping them.

## 8. Risks

- **Wrong tool chosen** → wrong answer looks confident. Mitigation: every answer states which page it came from and shows the working; C3 measures this.
- **AI wording adds facts** → checker plus template fallback.
- **Costs grow with use** → daily limits, monthly cap, caching, model choice from C3.
- **Privacy** → birth data never leaves our server to the AI; no chat storage by default; Privacy page must mention the AI provider before launch.
- **Telugu quality** → C3 includes Telugu questions; a native speaker reviews template and AI answers.
