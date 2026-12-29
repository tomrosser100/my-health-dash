# My health dash

An Android-first, single-page health dashboard. Serve the static shell from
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

For GitHub Pages, a private personal repository needs GitHub Pro and the
published site is public. If that is acceptable, use a Pages workflow that
uploads only `app/` as its site artifact. Review those files first.
See GitHub's [plan requirements](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
and [publishing options](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
(checked 2026-12-29).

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
