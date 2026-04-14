# Haunt

A Slack bot that haunts codeowners with escalating spooky reminders until they review your PRs.

![Death Tarot Card](tarots/death.png)

## How it works

1. Mention `@haunt @person <GitHub PR URL>` in any channel
2. Haunt starts following that person across Slack
3. Every time they post a message, Haunt replies in-thread with a haunting reminder
4. The haunting **escalates** the longer they ignore the PR:

| Tier | Name | Kicks in | Rate |
|------|------|----------|------|
| 1 | Whisper | Immediately | Every 2 hours |
| 2 | Specter | 4 hours | Every hour |
| 3 | Poltergeist | 1 day | Every 30 min |
| 4 | Banshee | 3 days | Every 15 min |

5. The curse is lifted when the PR is reviewed (auto-detected via GitHub) or manually with `/haunt-banish`

## Tarot cards

~60% of haunting messages are **tarot readings** -- Balatro-inspired pixel art cards with PR-themed fortunes. There are 12 cards in the deck, and the bot tracks your collection:

- **Per-curse deck**: Can you review the PR before all 12 cards are drawn?
- **Lifetime collection**: Cards you've collected across all hauntings persist forever
- **Full deck event**: If all 12 cards are drawn before you review... the channel finds out

Use `/haunt-collection` to view your cards.

## Commands

| Command | Description |
|---------|-------------|
| `@haunt @person <PR URL>` | Cast a curse |
| `/haunt-banish <PR URL \| all>` | Lift a curse |
| `/haunt-status` | View all active hauntings |
| `/haunt-collection` | View your tarot card collection |

## Setup

### 1. Create a Slack app

Go to [api.slack.com/apps](https://api.slack.com/apps) and create a new app from the included `manifest.json`.

Then grab your tokens:
- **Basic Information** > Signing Secret
- **OAuth & Permissions** > Install to Workspace > Bot User OAuth Token (`xoxb-...`)
- **Socket Mode** > Generate app-level token with `connections:write` scope (`xapp-...`)

### 2. Configure environment

```bash
cp .env.example .env
# Fill in your tokens
```

### 3. (Optional) GitHub integration

Add a GitHub personal access token to `.env` for automatic curse lifting when PRs are reviewed:

```
GITHUB_TOKEN=ghp_...
```

Needs `repo` scope (classic) or pull request read access (fine-grained).

### 4. Run

```bash
npm install
npx tsx src/index.ts       # development
```

Or build and run:

```bash
npm run build
npm start
```

## Tech stack

- TypeScript + Node.js
- [Bolt.js](https://slack.dev/bolt-js) (Slack SDK) in Socket Mode
- SQLite via better-sqlite3
- Express for optional GitHub webhooks
