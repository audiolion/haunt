# Haunt

A Slack bot that haunts code reviewers with escalating spooky reminders until they review PRs. Built with TypeScript, Bolt.js (Socket Mode), SQLite, and Express. Features a Balatro-inspired gamification system with Spirit Points, booster packs, achievements, and three collection types.

## Commands

```bash
npm run dev        # development with hot reload (tsx watch)
npm run build      # compile TypeScript to dist/
npm start          # run compiled output
npm run typecheck  # type-check without emitting
```

## Architecture

```
src/
  index.ts                  # entrypoint — wires up DB, Slack app, listeners, webhook server
  config.ts                 # env var loading (dotenv), all config lives here
  types.ts                  # shared interfaces (Haunting, SP, collections, packs, achievements)
  assets.ts                 # centralized asset map (emoji placeholders → image URLs)
  db/
    database.ts             # SQLite init (WAL mode), all table DDL
    hauntings.ts            # haunting CRUD, rate limits, tarot collection queries
    spirit-points.ts        # SP transaction log, user_stats CRUD
    collections.ts          # rune_collection + relic_collection CRUD
    achievements.ts         # achievement progress CRUD
    packs.ts                # booster_packs CRUD
  engine/
    escalation.ts           # tier calculation (Whisper → Specter → Poltergeist → Banshee)
    ratelimit.ts            # per-haunting per-channel reply cooldowns
    spirit-points.ts        # awardSP() orchestrator — awards SP, checks pack thresholds
    achievements.ts         # checkAchievements() — updates progress, awards relics
    packs.ts                # generatePackContents() — weighted pool selection per pack type
  slack/
    app.ts                  # Bolt.js App creation (socket mode)
    listeners/
      mention.ts            # app_mention — creates haunting, tracks stats, checks achievements
      message.ts            # message handler — sends tier messages, awards SP trickle
      commands.ts           # slash commands: banish, status, collection, open, profile, achievements
      actions.ts            # block_actions handlers for pack reveal/claim buttons
    messages/
      announcements.ts      # curse-cast, curse-lifted, speed exorcism templates
      pools.ts              # per-tier haunting message templates (Whisper/Specter/Poltergeist/Banshee)
      tarot.ts              # tarot deck definitions (12 cards, names, images, readings)
      runes.ts              # rune definitions (8 runes, virtues, display helpers)
      relics.ts             # relic definitions (10 relics, achievements, flavor text)
      packs.ts              # pack opening Block Kit messages (face-down, revealed, claimed states)
      packs-notify.ts       # pack type display names
      achievements.ts       # achievement definitions + unlock announcement templates
      formatter.ts          # template interpolation and pickRandom helper
  github/
    parser.ts               # regex extraction of owner/repo/number from GitHub PR URLs
    client.ts               # GitHub GraphQL API client — PR status checks
    handler.ts              # webhook handler — resolves hauntings, awards SP, speed flair
    server.ts               # Express server for GitHub webhooks with HMAC verification
```

## Key concepts

- **Haunting**: a curse binding a Slack user to a PR. Created via `@haunt @person <PR URL>`. One active haunting per user+PR pair.
- **Escalation tiers**: Whisper (0h) → Specter (4h) → Poltergeist (24h) → Banshee (72h). Each tier has its own message pool and rate limit window.
- **Rate limiting**: per-haunting per-channel cooldown. Higher tiers reply more frequently.
- **Spirit Points (SP)**: Universal XP currency. Earned by haunted users (5 SP per reply, 50-150 SP on resolution with speed bonuses) and invokers (15 SP when their haunting resolves). SP thresholds grant booster packs (100 SP → Spectral, 300 SP → Arcana, 750 SP → Relic).
- **Booster packs**: Three types (Spectral, Arcana, Relic). Opened via `/haunt-open` with interactive card reveal UX. Contents generated at open time from weighted pools.
- **Collections**: Three types — Tarot Cards (12, from packs), Runes (8, level I-V, from packs), Relics (10, from achievements).
- **Achievements**: 13 milestones tracked as progress/target. Some unlock relics. Checked lazily after key events.
- **Resolution**: curses lift via GitHub webhook/polling or manual `/haunt-banish`. Speed bonuses for fast reviews.

## Database

SQLite at `data/haunt.db` (WAL mode). Tables: `hauntings`, `rate_limits`, `tarot_draws` (legacy), `user_collection`, `spirit_points`, `user_stats`, `rune_collection`, `relic_collection`, `achievements`, `booster_packs`. Schema defined inline in `src/db/database.ts`.

## Slash commands

- `/haunt-banish [PR_URL | all]` — lift curses
- `/haunt-status` — view active hauntings
- `/haunt-collection` — view tarot, rune, and relic collections
- `/haunt-open` — open booster packs
- `/haunt-profile` — view SP, stats, pack inventory
- `/haunt-achievements` — view achievement progress

## Environment variables

Required: `SLACK_BOT_TOKEN`, `SLACK_APP_TOKEN`, `SLACK_SIGNING_SECRET`

Optional: `GITHUB_TOKEN`, `GITHUB_WEBHOOK_SECRET`, `GITHUB_WEBHOOK_PORT` (default 3457), `DATABASE_PATH` (default `./data/haunt.db`), `TIER_2_AFTER_HOURS` (4), `TIER_3_AFTER_HOURS` (24), `TIER_4_AFTER_HOURS` (72), `RATE_LIMIT_TIER_*_MINUTES`, `MAX_REPLIES_PER_MESSAGE` (2)

## Conventions

- No test framework is set up. No tests exist yet.
- Message templates use `{placeholder}` syntax interpolated by `formatMessage()` in `formatter.ts`.
- All DB access is synchronous (better-sqlite3). Queries organized by domain: `hauntings.ts`, `spirit-points.ts`, `collections.ts`, `achievements.ts`, `packs.ts`.
- Art assets use a centralized map in `src/assets.ts`. Each item has an emoji placeholder and optional image URL. When pixel art is ready, update the `image` field and Block Kit rendering switches automatically.
- Tarot card images are hosted via raw GitHub URLs pointing to `tarots/*.png` in this repo.
- Slack messages use mrkdwn format and Block Kit (for packs, collections). Interactivity is enabled for pack opening buttons.
