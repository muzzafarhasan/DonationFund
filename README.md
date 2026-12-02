# Donation POS — Offline Till, Receipts & Donor Cards

A single-page, **offline-first** donation collection register for charity booths, fundraisers,
mosques, and collection desks. Register donors, take cash and cheque donations, print 58 mm /
80 mm thermal receipts, issue QR-coded donor membership cards, run a cash till with a Z-report,
and back everything up as JSON — with no internet, no account, no build step and no server-side
code.

Everything is plain **HTML + CSS + vanilla JavaScript**. There are no frameworks, no bundlers,
no package installs and **no runtime dependencies** after first load (all CDN libraries are
pre-cached by the service worker).

> **Version 3.0.0** — Complete feature set: POS · Till · Thermal Receipts · QR Codes · Donor
> Cards · Camera Scanner · PIN Lock · WhatsApp Share · PWA Install

---

## Contents

- [Quick start](#quick-start)
- [Install as an app (PWA)](#install-as-an-app-pwa)
- [Feature overview](#feature-overview)
- [Screens tour](#screens-tour)
- [Thermal printing guide](#thermal-printing-guide)
- [Donor membership cards](#donor-membership-cards)
- [Camera QR scanning](#camera-qr-scanning)
- [Cashier PIN lock](#cashier-pin-lock)
- [WhatsApp sharing](#whatsapp-sharing)
- [Till sessions & Z-report maths](#till-sessions--z-report-maths)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Data, storage & privacy](#data-storage--privacy)
- [Backup, restore & export](#backup-restore--export)
- [Data model](#data-model)
- [Receipt numbering & duplicate detection](#receipt-numbering--duplicate-detection)
- [Project structure](#project-structure)
- [Customising](#customising)
- [Troubleshooting](#troubleshooting)
- [Browser support](#browser-support)
- [Manual smoke test](#manual-smoke-test)
- [Limitations](#limitations)

---

## Quick start

The app is a static folder. There is nothing to compile and nothing to install.

**Option A — just open it**

```
double-click index.html
```

The full app runs: donors, donations, till, receipts, cards, scanning, printing, backup and
restore all work. Data is saved on the device. The only things a `file://` URL cannot do are
*install* the app, register a service worker, or access the camera — those are browser security
rules, not app limitations.

**Option B — serve the folder (required for install / service worker / camera)**

Any static file host works. Pick whichever you already have:

| Environment | Command / action |
| --- | --- |
| VS Code | Live Server extension → “Open with Live Server” |
| Node | `npx serve .` |
| PHP | `php -S localhost:8080` |
| Static hosting | Upload the folder to Netlify, GitHub Pages, Cloudflare Pages, S3, nginx, Apache… |

Then open `http://localhost:8080` (or your HTTPS URL). The **Install app** button in the header
becomes usable.

> No Python, Node or PHP code ships with this project. Those commands are only examples of
> static servers you may already have — the app itself never executes them.

---

## Install as an app (PWA)

1. Serve the folder over **HTTPS** or **http://localhost** (see above).
2. Open the app once so the service worker can cache the shell and libraries.
3. Click **Install app** in the header.

If the browser does not offer a prompt, click **Install app** anyway — it opens an install
diagnostics panel that checks each requirement live:

- secure context (HTTPS or localhost)
- service worker registered and controlling the page
- `manifest.json` reachable and parseable
- 192 px and 512 px icons present
- browser install prompt received
- whether the app is already running installed

The panel also offers **Repair offline cache** (unregisters workers, clears caches, re-registers,
reloads) and **Reload & retry**.

Manual alternatives:

- **Chrome / Edge (desktop):** address-bar install icon, or menu → *Install app*
- **Android Chrome:** menu → *Add to Home screen* / *Install app*
- **iOS / iPadOS Safari:** Share → *Add to Home Screen*
- **Already installed:** the header button reads *Installed* and the app opens standalone

Once installed, the **Install app** button automatically hides itself.

---

## Feature overview

### Core POS
- Large amount display with a 12-key pad (`7 8 9 / 4 5 6 / 1 2 3 / . 0 ⌫`)
- Quick-amount presets that **add** to the amount — tap `+500` twice for 1,000
- **Drag presets to reorder them**; the order is saved to config
- Donor search by name, phone, donor code, or member number — or leave empty for **Walk-in**
- Purpose: General, Building, Event, Zakat, Other (free text)
- Payment mode: **Cash** or **Cheque**
- Notes field (use it for cheque numbers)
- **Collect & Print** saves the donation, then offers Print, Preview and Next donation
- If no till session is open you get a warning and can still record with an override

### Donor Registry
- Searchable registry with per-donor gift count and total
- Add, edit and delete donors (deletion is undoable from the toast)
- Opening a donor shows contact details, total donated, active gift count, last gift date
  and full donation history
- **Duplicate detection** on phone/email with override option
- Auto-generated `DNR-YYYY-####` donor codes
- Auto-generated `MEM-YYYY-####` member numbers for donor cards

### Donor Membership Cards
- Credit-card-sized (86 × 54 mm) membership cards with QR code
- **5 themes**: Forest Green, Amber Gold, Royal Blue, Crimson, Slate
- Uploadable donor photo (≤ 500 KB, stored as data URL)
- QR code links to `{qrBaseUrl}donor/{memberNo}` for verification
- **Print to thermal paper** (58 mm / 80 mm) or **A4** for cut-out cards
- Card number, donor code, gift count and total displayed on card

### Camera QR Scanning
- 📷 Scan button on Quick Donate donor area
- Reads donor card QR codes and auto-selects the matching donor
- Supports `DNR-YYYY-####`, `MEM-YYYY-####`, and URL-based QR codes
- **Switch camera** (front/rear) and **scan from image** fallbacks
- Vibration feedback on mobile (success / not-found)
- Graceful handling of missing camera, denied permission, unrecognized codes
- All decoding happens locally — no data leaves the device

### Receipts
- **Real QR codes** (via QRCode.js) linking to verification URL
- Amount in words using Indian numbering (Lakh / Crore) — currency-aware
- **WhatsApp sharing** via Web Share API (with image) or fallback to `wa.me` link
- Live preview with paper size, copies, font scale, ink density, logo, QR, footer toggles
- Voided receipts show `*** VOID ***` banner with reason

### Till Register
- Open a session with a cashier name and opening float
- Live cash and cheque totals, expected drawer cash
- Manual **Cash in** / **Cash out** movements with reasons
- Closing prompts for counted cash, shows variance live, produces printable **Z-report**
- Closed sessions listed with balanced / variance badge and reopenable reports

### Cashier PIN Lock
- **SHA-256 hashed** PIN (4–8 digits) — never stored in plaintext
- Configurable auto-idle timeout (1, 2, 5, 10, 15, 30 minutes or disabled)
- Lock button in header and mobile menu (visible only when PIN is set)
- "Forgot PIN" requires typing `WIPE` and wipes all data — no backdoor
- Idle timer pauses while locked; resets on any activity while unlocked

### Data Tools
- Backup JSON (with schema version and counts)
- Restore JSON with validation and confirmation
- Export donations as CSV (filtered view, bulk selection, or all)
- Saved filter views with names
- Reset demo data or wipe everything

---

## Screens tour

| Screen | Route | Purpose |
| --- | --- | --- |
| Dashboard | `#/dashboard` | Today's totals, 7-day trend, quick actions, recent receipts |
| Quick Donate | `#/donate` | POS numpad, donor search/scan, collect & print |
| Donors | `#/donors` | Registry with search, add/edit, card printing |
| Donor History | `#/donors/<id>` | Contact, totals, donation list, card button |
| Donations | `#/donations` | Filtered ledger, bulk void, CSV export, saved views |
| Till Register | `#/till` | Open/close sessions, cash movements, Z-reports |
| Settings | `#/settings` | Organisation, receipts, PIN, cards, data tools |

---

## Thermal printing guide

Printing uses `window.print()` with an isolated print stylesheet — the most reliable
cross-device method. Only the hidden `#receipt` element is visible during printing.

### Paper sizes

| Paper | Page size | Columns | Printable width |
| --- | --- | --- | --- |
| 58 mm | `58mm auto` | 32 monospace characters | 48 mm |
| 80 mm | `80mm auto` | 48 monospace characters | 72 mm |

The `@page` rule is injected dynamically because CSS variables are not valid inside `@page`
descriptors. Character pitch is a physical 1.5 mm, matching ESC/POS Font A at 203 dpi, so lines
stay aligned on both widths.

### Receipt preview controls

The preview is a live paper mock-up with a permanently visible control column:

| Control | Effect |
| --- | --- |
| Paper size | 58 mm ↔ 80 mm, re-flows to 32 / 48 columns |
| Copies | 1–4 sheets, stacked with cut marks |
| Font scale | 80 %–140 % of the base pitch |
| Ink density | Light / Normal / Dark |
| Show logo | Toggles the organisation logo block |
| QR verification | Toggles the printed verification URL and QR code |
| Footer text | Toggles the configured footer |
| Cut marks | Toggles ✂ separators between copies |
| Reset | Restores every control to config defaults |
| Copy text | Copies the plain-text receipt to the clipboard |
| Print | Sends the current configuration to the print dialog |
| Share on WhatsApp | Opens Web Share or `wa.me` link with receipt text |

### Printer setup

**In the print dialog choose: your thermal printer · margins `None` · scale `100 %` ·
headers/footers off.**

- **Android + Chrome:** pair a Bluetooth 58 mm / 80 mm printer through a system print service,
  or use *Save as PDF* to test alignment.
- **Desktop:** install the printer's driver; set the paper size to 58 mm or 80 mm roll.
- **Test without hardware:** print to PDF and check that no line wraps unexpectedly.

### Receipt contents

Organisation header (optional logo), receipt number, date/time, cashier, donor name and code,
purpose, payment mode, notes, boxed total, **amount in words** using Indian numbering
(Lakh / Crore, currency-aware minor units), QR code with verification URL, footer, and a
`*** VOID ***` banner with reason for voided receipts. Z-reports print on the same paper.

---

## Donor membership cards

### Card anatomy

- **Top row**: organisation name, registration number, gold chip graphic
- **Middle**: donor photo (or initials), name, donor code, gift count + total
- **Bottom**: membership number (`MEM-YYYY-####`), QR code
- **Corner**: "MEMBER" label with last donation date

### Card themes

| Theme | Palette | Best for |
| --- | --- | --- |
| 🌲 Forest Green | Deep green + gold | Default, premium feel |
| 🟠 Amber Gold | Warm brown + amber | Warm, traditional |
| 🔵 Royal Blue | Deep blue + gold | Corporate, formal |
| 🔴 Crimson | Deep red + gold | Bold, celebratory |
| ⚫ Slate | Cool grey | Modern, minimal |

### Printing cards

- **Thermal 58 mm / 80 mm**: card fills the width, height scales proportionally
- **A4**: card prints at standard 86 × 54 mm credit card size, centered on page for cut-out
- Photo uploads are limited to 500 KB and stored as data URLs in the donor record
- QR codes link to `{qrBaseUrl}donor/{memberNo}` for verification

### Card workflow

1. Open a donor's history screen
2. Tap **💳 Card** (or the 💳 button in the donor list)
3. Choose theme, upload photo if desired
4. Tap **🖨 Print Card** → browser print dialog opens
5. Select paper (thermal or A4), margins None, scale 100 %

---

## Camera QR scanning

### How to use

1. Open **Quick Donate** screen
2. Tap the green **📷 Scan** button next to the donor search box
3. Allow camera permission when prompted
4. Hold a donor card QR code inside the golden viewfinder frame
5. On successful scan: device vibrates (mobile), donor auto-selected, modal closes

### What the scanner reads

The scanner matches QR codes in this order:

1. **Regex extraction** — looks for `DNR-YYYY-####` or `MEM-YYYY-####` anywhere in the text
2. **URL prefix stripping** — if text starts with `cfg.qrBaseUrl`, extracts the suffix
3. **Exact match** — compares full text against any donor's `donorCode` or `memberNo`

This means the scanner works with:
- QR codes generated by this app (donor cards and receipts)
- Any third-party QR containing a donor/member code
- Raw text codes typed into a QR generator

### Fallbacks

- **🔄 Switch camera**: toggle between front/rear cameras (auto-detects rear camera)
- **🖼️ From image**: upload a saved QR image to decode without a camera
- **Close**: stops the camera immediately, no lingering stream

### Privacy

- Camera access is **on-demand** — only requested when user taps Scan
- No data leaves the device — QR decoding happens locally via `html5-qrcode`
- No frames are stored — only the decoded text is processed
- Camera stream stops immediately on modal close, successful scan, error, or navigation
- Permission state persists per browser

---

## Cashier PIN lock

### Setting a PIN

1. Go to **Settings → Cashier PIN & Auto-lock**
2. Enter a 4–8 digit PIN in both fields
3. Choose an idle timeout (1–30 minutes, or Disabled)
4. Tap **💾 Save PIN settings**

The PIN is stored as a **SHA-256 hash** — never in plaintext.

### Locking

- **Auto-lock**: triggers after the configured idle timeout (no activity)
- **Manual lock**: tap the 🔒 button in the header or mobile menu
- Any activity (mouse, keyboard, touch, scroll, focus) resets the idle timer

### Unlocking

1. Lock screen appears with org name and PIN input
2. Enter the PIN → tap **🔓 Unlock**
3. Wrong PIN: input shakes, clears, shows error message
4. Correct PIN: unlocks, toast "Unlocked", idle timer resets

### Forgot PIN?

There is **no recovery**. Tap **Forgot PIN?**, type `WIPE` to confirm, and all data is wiped
and reset to fresh demo data. This is a security feature — not a bug.

### Removing the PIN

Tap **Remove PIN** in Settings → confirm → lock button hides, auto-lock stops.

---

## WhatsApp sharing

After collecting a donation, tap **📱 Share on WhatsApp** in the receipt preview:

- **On mobile with Web Share API**: opens native share sheet with receipt text
- **Fallback**: opens `https://wa.me/?text=...` with pre-filled receipt text

Shared text includes:
- Receipt number
- Amount (formatted)
- Donor name
- Purpose
- Date/time
- Verification URL

For image sharing (receipt as PNG), the app uses the Web Share API with files when supported.

---

## Till sessions & Z-report maths

```
expected drawer = opening float + cash in − cash out + cash sales
variance        = counted cash − expected drawer
```

- **Cash sales** = active `Cash` donations attached to this session
- **Cheques never enter the drawer** — they are reported separately
- **Voided donations are excluded** from every total and from the Z-report
- A variance of `0` shows a **Balanced** badge; anything else is flagged amber

Worked example: open with 500, collect 1,000 cash, cash-out 100, count 1,400 → variance 0.

---

## Keyboard shortcuts

### Quick Donate screen (focus outside text fields)

| Key | Action |
| --- | --- |
| `0`–`9` | Append digit to the amount |
| `.` | Decimal point (max 2 decimals) |
| `Backspace` | Delete last character |
| `Esc` | Clear the amount |
| `Enter` | Collect & print |

### Global

| Key | Action |
| --- | --- |
| `Esc` | Close any modal, drawer, menu, or lock screen |
| `Tab` | Cycle focus within the active modal/drawer (focus trap) |

---

## Data, storage & privacy

- **Storage key space:** `config`, `donors`, `donations`, `tillSessions`
- **Engine:** IndexedDB (`donation-pos-offline` / `kv`), falling back to `localStorage`
  (`dp:` prefix) when IndexedDB is unavailable; the active engine is shown in the footer
- **Money:** stored as **integer paise/cents**, formatted only for display
- **Timestamps:** ISO 8601 strings; date grouping and receipt dates use booth-local time
- **Reads:** an in-memory cache avoids repeated IndexedDB round-trips
- **PIN:** stored as **SHA-256 hash**, never plaintext
- **Photos:** stored as data URLs in donor records (≤ 500 KB recommended)
- **Privacy:** all data stays on the device. No network calls, no analytics, no telemetry.
  Clearing browser storage for the origin deletes the data — keep JSON backups.

The app opens with believable seeded records (6 donors, 12 receipts, one closed and one open
till session) so the workflow is explorable immediately. Use **Settings → Wipe all data** or
**Reset demo data** to start from your own figures.

---

## Backup, restore & export

### Backup (JSON)

Downloads `donationpos-backup-YYYYMMDD-HHmmss.json`:

```json
{
  "app": "DonationPOS",
  "schema": 3,
  "exportedAt": "2026-12-02T14:05:30.000Z",
  "counts": { "donors": 6, "donations": 12, "tillSessions": 2 },
  "data": {
    "config": {},
    "donors": [],
    "donations": [],
    "tillSessions": []
  }
}
```

### Restore

Pick a JSON file. The app validates the envelope (a bare `{config, donors, donations,
tillSessions}` object is also accepted), rejects malformed records, normalises sequence
counters and amounts, shows the record counts, and asks for confirmation before
**overwriting all current data**. Sequence counters are restored too, so numbering continues
correctly.

### CSV export

Available for the filtered view, the bulk selection, or all donations. Columns:

```
receiptNo, date, donorName, purpose, paymentMode, amount,
currency, status, voidReason, cashier, tillSessionId
```

Amounts are exported in major units with two decimals.

---

## Data model

```jsonc
// config
{
  "orgName": "Al-Noor Welfare Trust",
  "address": "12 Shahrah-e-Quaid, Karachi",
  "phone": "+92 21 3456 7890",
  "regNo": "REG-KHI-2019-0442",
  "logoDataUrl": "",
  "currency": "PKR",
  "paperSize": "58",              // "58" | "80"
  "receiptPrefix": "RCPT",
  "footerText": "JazakAllah Khair — your gift changes lives.",
  "enableQR": true,               // prints the verification URL + QR
  "qrBaseUrl": "https://alnoor.example.org/verify/",
  "cashierName": "Ayesha Khan",
  "cashierPinHash": null,         // SHA-256 hex string when set
  "idleTimeoutMinutes": 5,        // 0 = disabled
  "cardTheme": "forest",          // forest | amber | royal | crimson | slate
  "nextDonorSeq": 7,
  "nextReceiptSeq": 13,
  "nextMemberSeq": 1,
  "quickAmounts": [100, 500, 1000, 2500, 5000],
  "savedViews": []
}
```

```jsonc
// donors[]
{
  "id": "d1",
  "donorCode": "DNR-2026-0001",
  "memberNo": "MEM-2026-0001",
  "name": "Imran Sheikh",
  "phone": "+923001234567",
  "email": "imran@example.com",
  "address": "Block 4, Gulshan",
  "notes": "Prefers evening pickup",
  "photoUrl": "",                 // data URL when photo uploaded
  "createdAt": "2026-10-22T10:00:00.000Z",
  "memberSince": "2026-10-22T10:00:00.000Z",
  "updatedAt": "2026-11-04T09:12:00.000Z"   // present after an edit
}
```

```jsonc
// donations[]
{
  "id": "don7",
  "receiptNo": "RCPT-20261201-0007",
  "donorId": "d1",                // null for walk-in
  "donorName": "Imran Sheikh",    // snapshot, survives donor deletion
  "amount": 150000,               // paise
  "purpose": "Zakat",
  "paymentMode": "Cash",          // "Cash" | "Cheque"
  "notes": "",
  "cashier": "Ayesha Khan",
  "tillSessionId": "t-open",      // null when recorded outside a session
  "createdAt": "2026-12-01T10:25:00.000Z",
  "status": "active",             // "active" | "void"
  "voidReason": "",
  "voidedAt": "..."               // present when voided
}
```

```jsonc
// tillSessions[]
{
  "id": "t-open",
  "openedBy": "Ayesha Khan",
  "openedAt": "2026-12-01T09:00:00.000Z",
  "openingCash": 50000,
  "cashIn": 20000,
  "cashOut": 5000,
  "closedBy": null,
  "closedAt": null,
  "expectedClosingCash": null,
  "actualClosingCash": null,
  "variance": null,
  "status": "open",               // "open" | "closed"
  "transactions": [
    { "type": "in",  "amount": 20000, "reason": "Float top-up",  "at": "..." },
    { "type": "out", "amount": 5000,  "reason": "Receipt rolls", "at": "..." }
  ]
}
```

---

## Receipt numbering & duplicate detection

**Receipt numbers** — `{prefix}-YYYYMMDD-####`, e.g. `RCPT-20261201-0007`.
The counter is global (`config.nextReceiptSeq`) and is incremented **before** the donation is
written: a crash mid-save can leave a numbering *gap* but can never produce a *duplicate*
receipt number.

**Donor codes** — `DNR-YYYY-####` from `config.nextDonorSeq`, assigned once and never reused.

**Member numbers** — `MEM-YYYY-####` from `config.nextMemberSeq`, assigned once per donor.

**Duplicate detection** — on save, phone and email are compared against existing donors:

- phone: digits only, last 10 compared, so `+92 300 1234567` matches `03001234567`
- email: trimmed and lowercased
- matches produce an inline warning naming the existing donors; the button becomes
  **Save anyway**, and editing any field re-arms the check

---

## Project structure

```
.
├── index.html            # entire app: markup, styles, logic (ES module, inline)
├── manifest.json         # PWA manifest: name, icons, shortcuts, standalone display
├── sw.js                 # service worker: precache, offline fallback, cache versioning
├── icons/
│   ├── icon.svg          # general icon
│   ├── icon-192.png      # 192 × 192 install icon (generate from convert-icons.html)
│   └── icon-512.png      # 512 × 512 install / splash icon
├── convert-icons.html    # helper tool to convert SVG icons to PNG
└── README.md
```

No `package.json`, no lockfile, no build output, no server scripts.

### External libraries (pre-cached by service worker)

| Library | Purpose | CDN |
| --- | --- | --- |
| QRCode.js | Generate QR codes for receipts and donor cards | `qrcode@1.5.3` |
| html5-qrcode | Camera-based QR scanning for donor selection | `html5-qrcode@2.3.8` |

Both are loaded on first visit and cached for offline use.

---

## Customising

| What | Where |
| --- | --- |
| Palette | `:root` custom properties at the top of `index.html` — deep ledger green field, warm paper neutrals, amber / acid-green / electric-blue / magenta accents, semantic success-warning-danger-info tones |
| Seed records | `seedData()` in `index.html` |
| Storage namespace | `DB_NAME`, `STORE`, and the `dp:` localStorage prefix |
| Cache version | `CACHE` in `sw.js` — bump on every shell change |
| App name / colours | `manifest.json` (`name`, `short_name`, `theme_color`, `background_color`) |
| Purposes | the `#purpose` select in `screenDonate()` |
| Currencies | the `cur` array in `screenSettings()` and `CUR_WORDS` for amount-in-words |
| Card themes | the `themes` object in `buildCardHTML()` |
| Receipt layout | `buildReceipt()`; Z-report layout in `buildZReport()` |
| Column widths | `applyPaperSize()` and the print rules in the stylesheet |
| Idle timeout options | the `#s-idle` select in `screenSettings()` |
| QR scanner viewfinder | `.scanner-frame` CSS and `qrbox` callback in `openDonorScanner()` |

---

## Troubleshooting

**Install button does nothing / no prompt**
You are on `file://` or a non-secure origin. Serve the folder over HTTPS or `localhost`.
Click **Install app** to see exactly which requirement is failing.

**"Repair offline cache" then reload**
Fixes a stale or half-registered service worker after editing files.

**My edits don't appear**
The service worker is cache-first. Bump `CACHE` in `sw.js`, or hard-reload, or use
*Repair offline cache*.

**Camera permission denied**
Enable camera access in browser settings for the site. On mobile, also check OS-level
permissions.

**QR scanner says "No cameras detected"**
Use the **🖼️ From image** button to scan a saved QR code instead.

**Receipt lines wrap or look misaligned**
Set margins to **None**, scale to **100 %**, disable headers/footers, and match the paper size
in the driver to the app setting (58 mm ↔ 32 columns, 80 mm ↔ 48 columns).

**Logo does not print**
Logos are rasterised to grayscale for thermal output; use a high-contrast image under 300 KB.

**Donor card QR doesn't scan**
Check that the QR code is at least 13 mm wide when printed. Thermal printers may need higher
ink density (Dark mode in preview).

**Where is my data?**
In this browser profile, for this origin. Moving from `file://` to `localhost`, changing port,
or switching browser creates a different store — export a JSON backup and restore it there.

**Storage shows `localStorage`**
IndexedDB was unavailable (private mode, restrictions, or an old browser). The app keeps
working; capacity is smaller, so back up more often.

**PIN lock not appearing**
Set a PIN in **Settings → Cashier PIN & Auto-lock** first. The lock button only appears when
a PIN is configured.

---

## Browser support

| Browser | App | Install | Camera |
| --- | --- | --- | --- |
| Chrome / Edge (desktop) | ✅ | ✅ install prompt | ✅ |
| Chrome (Android) | ✅ | ✅ Add to Home screen | ✅ |
| Safari (iOS / iPadOS) | ✅ | ✅ Share → Add to Home Screen | ✅ |
| Safari (macOS) | ✅ | ✅ Add to Dock (recent versions) | ✅ |
| Firefox | ✅ | ⚠️ no desktop PWA install; app still works offline via cache | ✅ |

Requires a modern browser with ES modules, `structuredClone` (with a JSON fallback),
IndexedDB or `localStorage`, `crypto.subtle` (for PIN hashing), and `navigator.mediaDevices`
(for camera scanning).

---

## Manual smoke test

Run this against your own deployment to confirm the build behaves as intended:

1. Open the folder over `localhost`, confirm the dashboard shows seeded totals.
2. Install the app; reopen it from the home screen / desktop shortcut.
3. Go offline; reload — the shell loads and the badge reads **Offline**.
4. Register a donor; try a duplicate phone number and confirm the warning + override.
5. Collect five donations mixing cash and cheque, walk-in and registered donors; verify
   receipt numbers increment without duplicates.
6. Print a receipt at 58 mm and at 80 mm; check alignment in the preview and print output.
7. Void a receipt with a reason; confirm totals drop and **Undo** restores it.
8. Open a till with 500, collect 1,000 cash, cash-out 100, close with 1,400 → variance 0.
9. Save a filtered view, reapply it, bulk-select and export the selection as CSV.
10. Backup JSON → wipe all data → restore the file → verify records and counters return.
11. Set a PIN (1234), set idle to 1 minute, wait → confirm auto-lock triggers.
12. Enter wrong PIN → input shakes; enter correct PIN → unlocks.
13. Open a donor's history → tap 💳 Card → change theme → upload photo → print card.
14. Open Quick Donate → tap 📷 Scan → scan a donor card QR → confirm donor auto-selected.
15. Scan a random QR (not a donor) → confirm "Not found" message appears.
16. Share a receipt on WhatsApp → confirm text is pre-filled correctly.
17. Install the app → confirm the Install button hides itself.
18. Uninstall → reopen → confirm the Install button reappears.

---

## Limitations

- **Single device, single profile.** There is no sync or multi-user merging; move data with
  JSON backup / restore.
- **Install requires a secure context.** `file://` runs the full app but cannot install a PWA,
  register a service worker, or access the camera.
- **Verification link, not a server.** The QR codes link to a URL you configure — you must
  host the verification page yourself (or leave it as a placeholder).
- **Cash and cheque only.** Card / wallet tenders are not modelled.
- **Printing goes through the browser dialog.** Raw ESC/POS over WebUSB / WebSerial is
  intentionally out of scope.
- **Logo is stored as a data URL** inside config, so keep it small.
- **Donor photos are stored as data URLs** in donor records, so keep them under 500 KB.
- **No cashier PIN recovery.** "Forgot PIN" wipes all data — this is by design.
- **No multi-currency receipts.** Each receipt uses the single configured currency.
- **No audit log beyond void reasons.** Till movements and voids are recorded, but there is
  no separate audit trail table.

---

## License

Use, adapt and deploy freely for your organisation's fundraising. No warranty is provided;
verify totals and keep regular backups before relying on any register in production.

---

## Changelog

### v3.0.0 (2026-12-02)
- ✨ Donor membership cards with 5 themes, photo upload, QR code, thermal/A4 printing
- ✨ Camera QR scanning to auto-select donors (with image fallback)
- ✨ Cashier PIN lock with SHA-256 hashing and configurable auto-idle
- ✨ Real QR codes on receipts (via QRCode.js)
- ✨ WhatsApp sharing via Web Share API with fallback
- ✨ Amount in words using Indian numbering (Lakh / Crore)
- 🐛 Install button now hides when app is installed
- 🐛 Mobile menu with full navigation and lock button
- 🐛 Responsive layout for desktop, tablet, and mobile
- 🐛 PNG icons with maskable support for PWA install
- 📦 Service worker v10 precaches QR libraries for offline use

### v2.3.0 (2026-12-01)
- Mobile menu with slide-in drawer
- Responsive layout adjustments
- Install button auto-hide logic

### v2.0.0 (2026-11-30)
- Single-file offline HTML version
- Thermal receipt printing (58mm / 80mm)
- Till register with Z-reports
- Donor registry with duplicate detection
- Backup / restore / export

### v1.0.0 (2026-11-28)
- Initial multi-file version
- Core POS functionality
- Basic donor and donation management
