# My health dash

An Android-first, single-page health dashboard. Serve the static shell from
the repository root with `python3 -m http.server 8000 --bind 127.0.0.1 --directory app`
and open <http://127.0.0.1:8000/>. Run `node --test` from the root.
There is no dependency installation or build step.

## Intended behaviour

The design agreed on 2026-12-29 keeps disposable logs in the browser's
IndexedDB without a backend or backup. Only accepted events contribute to
the dashboard.

Save each diary note, then tap **Copy pending** and paste straight into a
fresh chat. This shares all pending notes, their IDs and timestamps with
that chat. Copy the full JSON reply and tap **Import** in the same browser.
If clipboard access is blocked, use the text box to copy or paste manually.
Include corrections before copying the batch. Imported notes are final.

[app/config.js](app/config.js) defines the shared vocabulary and defaults.
Nutrition days change at `DAY_START_HOUR` in `TIME_ZONE`, including on clock
change days. Muscle colours follow elapsed time since the last meaningful
training, fading from red through orange and yellow to grey at `RECOVERY_HOURS`.
Each front or back SVG region uses a `data-muscle` value from `MUSCLES`.

## Entry and reply contract

An entry has a stable string `id`, a `createdAt` timestamp, the original
free-form `text` and `events`. Timestamps are ISO 8601 UTC strings as produced
by `Date.toISOString()`. Pending entries have `events: null`.

A reply has one `entries` array. Each item gives an existing `id` and its
complete `events` array. For example, a single note can cover both kinds of
event.

```json
{
  "entries": [{
    "id": "example",
    "events": [
      {
        "type": "food", "occurredAt": "2026-01-07T12:30:00.000Z",
        "kcal": 310, "protein": 20, "carbs": 35, "fat": 10, "fibre": 4
      },
      {
        "type": "exercise", "occurredAt": "2026-01-07T11:20:00.000Z",
        "muscles": ["chest", "triceps"]
      }
    ]
  }]
}
```

Food values use all keys and units from `DAILY_TARGETS` and must be finite
and non-negative. Exercise lists only the distinct muscle groups meaningfully
trained. Use `createdAt` for `occurredAt` when the note gives no other time.
Accept a validated event array once per pending ID, keeping the original
note intact. Replaying a reply must never append events or double the totals.
