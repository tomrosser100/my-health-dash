# My health dash

[Open the dashboard](https://tomrosser100.github.io/my-health-dash/) on Android.
This is an experimental, single-page tool for personal use. The priority is
to make training and nutrition easy to read at a glance on a phone.

For local development, serve the static shell from
the repository root with `python3 -m http.server 8000 --bind 127.0.0.1 --directory app`
and open <http://127.0.0.1:8000/>. Run `node --test` from the root.
There is no dependency installation or build step.

## Host and install on Android

Serve only the contents of `app/` on a trusted HTTPS host. Use a stable
address ending in `/`, at the root or in a subdirectory. Keep the files
together and serve missing files as 404s. The local command above is for
testing on the same machine. A phone needs its own connection to the host.

Choose a dedicated origin if possible. All pages on the same scheme, host
and port can access the diary, even under different paths. Moving to a new
origin or browser profile starts a separate diary. Clearing site data
erases the notes.

1. Open the HTTPS address in a regular Chrome tab on Android while online.
2. In the three-dot menu look for **Install app**, **Install and create
   shortcut** or **Add to Home screen**. Choose **Install** if prompted.
3. Let the dashboard load, close its tabs and open the icon in airplane
   mode to check offline access. You can save notes offline and use chat
   when connected again.

Menu wording varies by version. See [Chromium's Android install options](https://github.com/chromium/chromium/blob/main/components/webapps/browser/android/android_webapps_strings.grd)
(checked 2026-12-29).

The [Pages workflow](.github/workflows/pages.yml) publishes the contents of
`app/` on changes to the app or workflow on `main`. Keep **Settings → Pages →
Source** set to **GitHub Actions**. To redeploy the current release, run
**Publish dashboard to GitHub Pages** manually on `main` under **Actions**.
Keep personal data out of the public repository.

## Release an update

Keep the asset list in [app/sw.js](app/sw.js) current and increment the
cache version for every release, including changes to configuration.
Publish all files together, or upload `sw.js` last. During development,
use **Bypass for network** in the browser's service worker tools to see
edits while the old cache is active.

To pick up an update, open the app online, allow the files to download,
then close the app and all dashboard tabs and reopen it. A failed download
keeps the previous version available. Updates leave the diary in place.

## Intended behaviour

The design agreed on 2026-12-29 keeps the diary in the browser's IndexedDB.
Manual copy and paste lets the user write naturally and choose when to
share notes with a chat, without sync or a backend. The data is disposable
while the design evolves. Everyday use will guide which conveniences are
worth adding. Backups, migrations and support for old formats are out of
scope for this experiment.

1. Write a note in your own words and tap **Save**. The diary trims whitespace
   at both ends and keeps spacing and line breaks inside the note. Save any
   corrections before copying the batch. Imported notes are final.
2. Tap **Copy pending** and paste into a fresh chat. The [prompt](app/exchange.js)
   includes all pending notes, their IDs and timestamps, and everything the
   chat needs to interpret them without prior conversation.
3. Use **Copy code** on the reply. In the same browser, save any new draft
   before tapping **Import**. You can also paste the reply into the diary
   box first. JSON objects, arrays and recognisable incomplete replies
   disable **Save** and take priority over the clipboard when you tap **Import**.
   The box clears only if the import accepts at least one new note and you
   haven't edited the text during import. Saved notes stay in the diary.
   Only accepted events count towards the dashboard.

If clipboard access is blocked, use the text box to copy or paste manually.

To start over in this browser profile, tap **Clear diary data** below
**Recent notes**, then **Delete all data**. This permanently removes all
pending and imported notes and their nutrition and exercise history.
Your unsaved draft stays in the box. The offline app and other site data
stay in place. Tap **Cancel** or press Escape to keep the diary.

[app/config.js](app/config.js) defines the shared vocabulary and provisional
nutrition targets. Historical diet planning material is background only.
Its recommendations need independent review before adoption.
Nutrition days change at `DAY_START_HOUR` in `TIME_ZONE`, including on clock
change days. Muscle readiness is deliberately a simple guide to time since
the last meaningful training, with no attempt to measure actual recovery.
Colours fade from red through orange and yellow to grey at `RECOVERY_HOURS`.
Each front or back SVG region uses a `data-muscle` value from `MUSCLES`.

## Entry and reply contract

An entry has a stable string `id`, a `createdAt` timestamp, the original
free-form `text` and `events`. Timestamps are ISO 8601 UTC strings as produced
by `Date.toISOString()`. Pending entries have `events: null`.

Since 2026-12-29, the importer accepts replies wrapped in single quotes or
code fences and can undo Markdown escapes on array brackets outside strings.
This accommodates chat formatting while keeping event validation intact.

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
