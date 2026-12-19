# Memory Lane

A private, personal-memory app. It helps you remember key things about the people in your life before you talk to them again, and doubles as a daily log, dream log and reminder list.

Everything stays on your device. There are no accounts, no server, no analytics and no social features.

- Next.js (App Router) + TypeScript + Tailwind, exported as a fully static site
- Local-first storage in IndexedDB through Dexie (`src/lib/data` is the only layer that touches it, so sync can be added later)
- Installable PWA that works offline
- Light, dark or follow-the-system theme; phone layout (bottom tabs) and desktop layout (left sidebar)

## Run it

You need Node.js 18.17 or newer.

```bash
npm install
npm run dev          # development, http://localhost:3000
```

To try the real offline/installable version:

```bash
npm run build        # writes the static site to ./out and generates the service worker
npm run preview      # serves ./out at http://localhost:4173
```

The service worker is only active in the built version, not in `npm run dev`.

Other scripts: `npm run lint`, `npm run typecheck`.

## Install it

- **Windows / Mac / Linux (Chrome or Edge):** open the preview or your hosted address, then use the install icon in the address bar (or Settings, Install).
- **Android (Chrome):** menu, Install app.
- **iPhone / iPad (Safari):** Share, Add to Home Screen.

Installing needs HTTPS (or `localhost`). The camera, passcode and notifications need it too.

## Host it

`npm run build` produces a plain static folder, `out/`. Upload it to any static host at the root of a domain: Vercel, Netlify, Cloudflare Pages, GitHub Pages (user/organisation site), or your own server. Hosting under a sub-path (`example.com/memory/`) is not supported without adding a `basePath`.

## Screens

| Screen | Address | What it does |
| --- | --- | --- |
| Home | `/` | The dashboard. Today's log prompt, six quick numbers (open reminders, people, entries and dreams this month, photos and clips, recordings) that link to their screens, quick-add buttons, a mood strip for the last 7 days, reminders due, people to catch up with, recent activity, backup reminder. |
| More | `/more` | Everything that is not one of the four daily tabs, grouped. |
| People | `/people` | Everyone you remember. Search by name, relation or tag; filter by tag. |
| Add / edit person | `/people/new`, `/people/edit?id=` | Name, photo, how you know them, tags, next catch-up date. Delete removes their notes and reminders too. |
| Person | `/people/view?id=` | Key points (pin up to 5), photos, clips and recordings attached to them, timeline of notes and tagged daily entries, next catch-up. |
| Before you meet | `/people/meet?id=` | The recall card: pinned and top key points, last three notes, last time you talked, open follow-ups, and a box to add a note right after talking. |
| Log | `/log` | Month calendar with a dot on every day that has an entry, plus that month's entries. |
| Day | `/log/day?date=` | As many entries as you like for a day, each with its own mood, text and tagged people. Add, edit or delete (with Undo). Shows photos and recordings from that day. Opens on today. |
| Dreams | `/dreams`, `/dreams/new`, `/dreams/edit?id=` | Quick-capture dream notes with date and tags, search and tag filter. Separate from the daily log. |
| Reminders | `/reminders`, `/reminders/new`, `/reminders/edit?id=` | Overdue, today, upcoming and done. Free-standing or linked to a person. |
| Capture | `/capture` | Camera for a photo or a clip of up to 10 seconds, with four looks (Warm, Cool, Mono, Fade). Attach to a person and a day. Falls back to choosing a file when no camera is available. |
| Library | `/capture/library` | Every saved photo and clip, newest first. Open or delete. Recordings are on the Sound recorder screen. |
| Sound recorder | `/recorder` | Record up to 10 minutes of audio with a live level meter, listen back, give it a title, attach it to a person and a day. Saved recordings are listed with a player each. |
| Search | `/search` | Searches people, key points, notes, daily entries, dreams and reminders at once. |
| Settings | `/settings` | Theme, passcode, notifications, export and import, storage, install, delete all data. |

## Navigation

- **Phones:** a bottom bar with Home, People, Log, Reminders and More. Dreams, Camera, Sound recorder, Library, Search and Settings are one tap from More.
- **Tablets and desktop (including Windows):** a left sidebar lists every screen in groups.

## Feedback

Every save, edit and delete shows a short message ("Note saved"). Deleting a note, key point, entry, dream, reminder, photo, clip or recording also shows **Undo** for a few seconds. Unexpected errors show a message instead of failing silently.

## Your data

- **Storage:** IndexedDB in this browser profile. Nothing is uploaded anywhere.
- **Backup:** Settings, Export backup, saves one JSON file with everything (photos and clips included). Import adds and updates; it never deletes what you already have. Today reminds you after 30 days without a backup.
- **Clean-up protection:** the app asks the browser not to evict its data. Browsers may refuse; Settings shows the result.
- **Passcode:** a 4 to 8 digit code asked on open and after a minute in the background. It is hashed with PBKDF2 (Web Crypto) with a random salt, and repeated wrong tries are slowed down. It keeps casual snoopers out; it does not encrypt the stored data.
- **Forgot the passcode:** the lock screen offers to delete all data and start again. Restore from a backup afterwards.

## Folder structure

```
src/
  app/             routes (thin pages) and global CSS (design tokens)
  components/
    ui/            buttons, cards, fields, chips, icons, skeletons
    shell/         tab bar / sidebar, lock screen, PWA startup
    people/ log/ dreams/ reminders/ capture/ home/ settings/ search/
  lib/
    db/            Dexie schema and client
    data/          the data-access layer and React hooks (only place that reads or writes the database)
    ...            time, theme, backup, lock, notifications, filters
public/            manifest, icons
scripts/           build-sw.mjs (service worker), preview.mjs (static preview server)
```

## Known limitations

- **Recordings** are saved in the format your browser records (WebM or MP4). Leaving the recorder screen while recording discards the take.

- **Notifications** appear only while the app is open or running in the background. Without a push server, no browser can wake a closed app. The Today list always shows what is due.
- **Looks on photos and clips** are applied when displayed; the saved original is untouched. A downloaded copy of the original does not carry the look.
- **iPhone:** Safari may clear data for sites unused for a long time; an app added to the Home Screen is safer. Export backups regularly either way.
- **Large libraries:** photos and clips count toward the browser's storage limit, and exports grow with them.
- **One device:** there is no sync. Move data between devices with export and import.
- **Updates:** a new version downloads in the background and a "reload" prompt appears; old and new files never mix in an open window.
