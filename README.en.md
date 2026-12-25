# 🌦️ Weather Station Dashboard

[🇧🇷 Português](README.md) · 🇺🇸 English

A web dashboard to monitor one or more **ESP8266** weather stations: it receives readings through a **REST API**, keeps the history in **Supabase**, shows **charts**, the city's **weather and forecast** (OpenWeatherMap), **Sun and Moon**, a **weather map** with rain radar, **device diagnostics**, a **public page**, **users with permissions**, **light and dark themes**, an **installable app (PWA)** and **push notifications** with alerts per ESP. Built with **Next.js** and hosted on **Vercel**.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![Database](https://img.shields.io/badge/database-Supabase-3ECF8E)
![Hosting](https://img.shields.io/badge/hosting-Vercel-black)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8)
![Version](https://img.shields.io/badge/dashboard-1.12.1-success)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

> This dashboard is the companion of the **ESP8266 Weather Station** firmware (see the firmware README): the ESP sends 20 fields every 15 min and this project receives, stores and displays them.

> The dashboard interface is in Portuguese. Page and button names are shown as they appear on screen, with a translation where needed.

<!-- Add your screenshots to docs/img/ and reference them here, for example:
![Public page](docs/img/publica.png)
![Dashboard (dark theme)](docs/img/painel-escuro.png)
![Dashboard (light theme)](docs/img/painel-claro.png)
-->

---

## 📑 Contents

1. [Features](#-features)
2. [How it works](#-how-it-works)
3. [Dashboard pages](#-dashboard-pages)
4. [Technologies](#-technologies)
5. [Installation](#-installation)
6. [First access](#-first-access)
7. [Users and permissions](#-users-and-permissions)
8. [Notifications and alerts](#-notifications-and-alerts)
9. [Installable app (PWA)](#-installable-app-pwa)
10. [ESP8266 integration (API)](#-esp8266-integration-api)
11. [API routes](#-api-routes)
12. [Database](#-database)
13. [Code customization](#-code-customization)
14. [Security](#-security)
15. [Troubleshooting](#-troubleshooting)
16. [Repository structure](#-repository-structure)
17. [Version history](#-version-history)
18. [Future ideas](#-future-ideas)
19. [Credits and license](#-credits-and-license)

---

## ✨ Features

**Readings and charts**
- Temperature and humidity from the ESP sensor, with one decimal place.
- Temperature and humidity chart over **24 hours, 7 days or 30 days** (hourly averages on long periods, to stay light on phones).
- **Period statistics**: minimum (with date and time), maximum (with date and time) and average of temperature and humidity.
- **Feels-like temperature** (heat index) and **dew point** with a comfort indicator, calculated from the sensor.
- **CSV export** of the period's readings (opens directly in Portuguese-locale Excel).

**City weather (OpenWeatherMap)**
- Each reading stores the **city** (OpenWeatherMap code and name); the dashboard has device and city selectors.
- **Current weather** highlighted (temperature, feels-like, humidity, wind, pressure, sunrise and sunset), with a day or night background according to the icon.
- **Forecast for the next 4 days**: maximum, minimum, description, icon and chance of rain.
- The query is made on the server with the user's key; the key never reaches the browser.

**Sun and Moon**
- Card with a **drawing of the Moon phase** (mirrored in the southern hemisphere), the phase name (the same as on the ESP screen), the **illuminated %** and whether it is waxing or waning.
- **Moonrise, moonset, sunrise and sunset**, and the dates of the **next full and new Moon**.
- Calculated in the browser from the city coordinates (**suncalc** library), without using the OpenWeatherMap quota. Without coordinates, only the phase is shown.

**Weather map (`/mapa`)**
- **OpenStreetMap** map (colors inverted in the dark theme) with the ESPs at the city coordinates and the latest temperature in a balloon.
- Tapping an ESP: temperature, humidity and, when logged in, **WiFi signal** (bars) and **battery** (level, voltage and external power), with online or offline status.
- Animated **rain radar** for the last 2 hours (RainViewer, free and keyless), with a time control.
- Logged in: OpenWeatherMap **temperature, rain, clouds, wind and pressure** layers, with legend. The dashboard fetches map tiles on the server (the key does not reach the browser) and caches them for 10 min.

**Devices**
- ESP registration by ID, with name and description, and **automatic registration** on the first upload (name and description blank).
- **Online/offline** status based on the upload interval reported by the ESP.
- **WiFi** (% and dBm), **battery** (icon, percentage, voltage, active or inactive, low warning) and **power source** (external power or battery).
- **Diagnostics**: sensor state, uptime, reason for the last restart (crashes in red), free memory, upload interval, OLED screen and chip ID.
- **Faulty sensor**: the dashboard warns, does not store the repeated or `0.0` reading and keeps the last good one.
- **Shortcut to the ESP page**: for admins, the IP is a link to `http://IP/` (same network). Other users only see the IP.

**Access**
- **Public page** as the home screen, no login, with only the ESPs the admin marks (no IP, firmware, WiFi or battery). **Entrar** (Sign in) button at the top right.
- **Users** of type **admin** (sees everything) or **normal** (only the ESPs granted by the admin).
- **OpenWeatherMap key per user**, masked in the interface (`************56f5`).
- **Main user** (`ADMIN_USER`): always admin, with emergency access through `ADMIN_PASSWORD`.
- **Login attempt limit**: 5 wrong passwords for the same user (or 20 in total) block the IP for 15 min.

**Notifications and app**
- **Push notifications** even with the app closed: temperature and humidity limits and battery warning **per ESP**, plus events (power outage, sensor failure, unexpected restart).
- **Installable PWA** on phone and computer, with its own icon and a friendly offline page.
- **Light and dark themes** (remembers the choice; follows the system on the first visit).
- The dashboard remembers the **last device and city** chosen.
- Responsive layout; result messages next to each save button.

---

## 🧭 How it works

```mermaid
flowchart LR
  ESP["ESP8266<br/>Weather Station"] -->|"POST /api/readings<br/>x-device-key"| API["Next.js API<br/>(Vercel)"]
  API --> DB[("Supabase<br/>Postgres")]
  API -->|"user's key"| OWM["OpenWeatherMap<br/>weather, forecast and map layers"]
  API -->|"Web Push"| PUSH["Push service<br/>(Google, Apple, Mozilla)"]
  PUSH --> CEL["Phone or computer<br/>(PWA)"]
  NAV["Browser"] -->|"public page and dashboard"| API
  NAV -->|"radar and base map"| MAPAS["RainViewer and<br/>OpenStreetMap"]
```

Neither the browser nor the ESP ever talks to the database directly: all access goes through the API, which holds the keys.

| Task | Interval |
|---|---|
| ESP upload to the API | every 15 min (reported in `send_interval_s`) |
| ESP considered offline | no reading for more than 2.5 times the upload interval (37.5 min with uploads every 15 min; if the ESP does not report `send_interval_s`, the dashboard assumes 15 min) |
| Device list and chart refresh | every 60 s |
| Current weather (OpenWeatherMap) | every 10 min (5 min server cache) |
| Forecast (OpenWeatherMap) | every 30 min (5 min server cache) |
| Sun and Moon card | every 10 min (calculated in the browser) |
| Rain radar on the map | frames every 10 min, list refreshed every 10 min |
| OpenWeatherMap map layers | 10 min cache in the browser and Vercel CDN |
| Repeated out-of-range warning | every 2 h (temperature and humidity) and 6 h (battery), while still out of range |
| Login session | 7 days |

---

## 📱 Dashboard pages

| Page | Access | Contents |
|---|---|---|
| **`/`** (public) | everyone | Device and city selectors, current weather, forecast, **Sun and Moon**, sensor (temperature, humidity, feels-like and dew point) and history with statistics. **Entrar** button (or **Painel**, if already logged in), theme and **Instalar app** (Install app) |
| **`/login`** | everyone | Username and password, with a link back to the public page |
| **`/painel`** | logged in | Everything on the public page, plus **WiFi**, **battery** and **power source**, faulty sensor warning, **CSV export** and the **Dispositivo** (Device) block with full diagnostics |
| **`/mapa`** | everyone | Map with the ESPs and **rain radar**. Without login, only public ESPs (balloon with temperature and humidity). Logged in, the granted ESPs (balloon with WiFi and battery) and the **temperature, rain, clouds, wind and pressure** layers |
| **`/devices`** | logged in | Lists ESPs with editable name and description, status, city, IP (link for admin) and battery. **Admin**: register, delete and mark as public |
| **`/users`** | admin | Create users, change type, OpenWeatherMap key (masked), password and **granted ESPs** of each normal user |
| **`/account`** | logged in | OpenWeatherMap key and password change. On phones, also Users, Public page, theme, install app and Sign out |
| **`/alerts`** | logged in | **Enable notifications on this device**, send a test and **alerts per ESP** |

**Navigation:** on computers and tablets, a **sidebar** with icons (Dashboard, Map, Devices and Alerts; My account, Users and Public page), the logged-in user, theme, install app and Sign out. On phones (up to 820 px), it becomes a **bottom tab bar** (Dashboard, Map, ESPs, Alerts and Account). On the public page, the top has the **Mapa** link. The look follows the ESP configuration page: large titles, cards in rows and on/off switches.

**Sensor cards:** the battery is green above 40%, yellow up to 40% and red up to 15% (with a low battery warning, which does not appear with external power). WiFi % comes from `2 × (rssi + 100)`, limited from 0 to 100.

---

## 🧰 Technologies

| Layer | Technology |
|---|---|
| Application | **Next.js 15** (App Router), **React 19**, **TypeScript** |
| Charts | **Recharts** |
| Database | **Supabase** (Postgres) with `@supabase/supabase-js`, server-side access only |
| Session | **jose** (JWT in an `httpOnly` cookie) and passwords with `scrypt` (Node `crypto`) |
| ESP API validation | **Zod** |
| Notifications | **web-push** (VAPID) and Service Worker |
| Weather | **OpenWeatherMap** API (`weather` and `forecast`) |
| Map | **Leaflet**, **OpenStreetMap** base map, **RainViewer** radar and **OpenWeatherMap** *Weather maps 1.0* layers |
| Sun and Moon | **suncalc** (calculated in the browser) |
| Look | System font (the same as the ESP `/config`), sidebar on computers and bottom tabs on phones, light and dark themes via CSS variables |
| Hosting | **Vercel** |

---

## 💻 Installation

### 1. Supabase
1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run the scripts:

| Situation | What to run |
|---|---|
| **New database** | `schema.sql` |
| **Database from a previous version** | `migration.sql`, `migration-v2.sql`, `migration-v3.sql`, `migration-v4.sql`, `migration-v5.sql`, `migration-v6.sql` and `migration-v7.sql`, in that order, skipping those already run (all keep the data) |

3. In **Project Settings → API**, copy the **project URL**. In **API Keys**, copy the secret key (`sb_secret_...`) or, in the *Legacy API Keys* tab, the `service_role`.

### 2. Notification keys
Generate the key pair once, on your computer:

```bash
npx web-push generate-vapid-keys
```

### 3. Vercel
1. Push this repository to GitHub and import it at [vercel.com](https://vercel.com) (**Add New → Project**). The preset should be Next.js.
2. In **Settings → Environment Variables**, create the variables below and deploy (variables only apply to new deploys; after creating them, do a *Redeploy*).

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase server key (never use the `NEXT_PUBLIC_` prefix) |
| `DEVICE_KEY` | Long password the ESP sends in the `x-device-key` header |
| `ADMIN_USER` | Main user (always admin) |
| `ADMIN_PASSWORD` | Main user's password |
| `AUTH_SECRET` | Secret used to sign the session (`openssl rand -base64 32`) |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Notification key pair |
| `VAPID_SUBJECT` | Notification contact, as `mailto:your@email` |
| `OWM_PUBLIC_KEY` | *Optional.* OpenWeatherMap key for the public page. If empty, uses the main user's and, failing that, another admin's |

The `.env.example` file has a template. **Never push the real `.env` to GitHub.**

### Local development

```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev                  # http://localhost:3000
```

---

## 🚀 First access

1. Open the Vercel address, click **Entrar** and use `ADMIN_USER` and `ADMIN_PASSWORD`. The main user is created on the first login and its password is always `ADMIN_PASSWORD`.
2. In **Minha conta** (My account), save your **OpenWeatherMap key** (create it at <https://home.openweathermap.org/api_keys>; new keys can take up to about 2 hours to activate).
3. Configure the ESP (`device_id`, URL `https://SEU-APP.vercel.app/api/readings` and `DEVICE_KEY`). On its first upload it appears by itself under **Dispositivos** (Devices).
4. In **Dispositivos**, give the ESP a name and description. To show it on the public page, tick **Mostrar na página pública** (Show on the public page) and click **Salvar** (Save).
5. In **Usuários** (Users), create the other users and tick each one's ESPs.
6. In **Alertas** (Alerts), tap **Ativar notificações neste aparelho** (Enable notifications on this device), use **Enviar teste** (Send test) and set each ESP's alerts.

> 💡 For the city weather to appear, the ESP must send `city_id` at least once.

---

## 👥 Users and permissions

| Action | No login | Normal user | Admin |
|---|---|---|---|
| View the public page | ✅ | ✅ | ✅ |
| View the dashboard | ❌ | granted ESPs only | all |
| Edit ESP name and description | ❌ | granted only | all |
| Register and delete ESPs | ❌ | ❌ | ✅ |
| Mark an ESP as public | ❌ | ❌ | ✅ |
| Create users and grant ESPs | ❌ | ❌ | ✅ |
| Export CSV | ❌ | granted only | all |
| Alerts per ESP | ❌ | granted only | all |
| Click the IP to open the ESP page | ❌ | ❌ (only sees the IP) | ✅ |
| Change own key and password | ❌ | ✅ | ✅ |

**Main user (`ADMIN_USER`):** always admin, cannot be deleted or demoted, and its password comes from the `ADMIN_PASSWORD` variable (it is not changed on screen). It serves as emergency access.

**Keys:** OpenWeatherMap keys appear masked (`************56f5`: only the last 4 characters). To change one, click the field and paste the new key; the masked value is never written back.

**New ESP:** an ESP created automatically by the API has no user with access. Only the admin sees it until granting it under **Usuários**.

---

## 🔔 Notifications and alerts

Each user configures, **for each ESP**, under **Alertas → Alertas por ESP**:

| Field | What it does |
|---|---|
| Minimum / maximum temperature | Warns when the limit is crossed (leave blank to not monitor) |
| Minimum / maximum humidity | Same, in % |
| Warn battery at (%) | Warns when the battery reaches that percentage or less |
| Alerts on | Turns the ESP's alerts on or pauses them |
| Warn when back to normal | Also warns when the value returns within range |
| Power outage | Warns when the ESP switches from external power to battery |
| Sensor failure | Warns when `sensor_ok` becomes `false` |
| Unexpected restart | Warns when the ESP restarts due to an exception or watchdog |

**How it works:**
- On each reading received, the API compares it with the limits of every user with access to the ESP and pushes to their devices, **even with the app closed**. This runs after replying to the ESP, without delaying it.
- The warning is sent when the value crosses the limit and **repeats** after 2 h (6 h for battery) if it stays out.
- A **margin** avoids repeated warnings when the value oscillates at the limit: "back to normal" only counts after 0.5 °C, 2 % humidity or 5 % battery of slack.
- While the ESP is on **external power**, the battery raises no warning. With a faulty sensor, temperature and humidity are not evaluated.
- Only those who still have access to the ESP receive it (admin or granted).
- Devices that no longer exist (the push service replies 404 or 410) are removed from the list automatically.

**Enable on a device:** under **Alertas**, tap **Ativar notificações neste aparelho** (each phone or browser enables it once) and use **Enviar teste**.

> ⚠️ **iPhone:** only works with the app installed from the Home Screen (iOS 16.4 or newer). **Android:** aggressive battery saving can delay browser notifications.

---

## 📲 Installable app (PWA)

- **Instalar app** button in the sidebar (on phones, under My account), when the browser allows it (Chrome and Edge). On iPhone: **Share → Add to Home Screen**.
- Own icon, opens full screen, bar color follows the theme.
- Without internet, it shows a notice page with a retry button.
- **Data is never cached**: the Service Worker only handles navigation, so old readings are never shown as current.
- The same Service Worker (`public/sw.js`) receives and shows push notifications; tapping opens the dashboard.
- **Notification icons:** `icon-192.png` appears inside the notification and `badge-96.png` (white silhouette on a transparent background) is the small icon on the Android status bar. Without the `badge`, Android shows a generic bell. For the notification to show the app's name and icon, install the PWA.

---

## 📡 ESP8266 integration (API)

The ESP sends a reading by `POST` every 15 min (and when you click **Enviar dados agora**, Send data now).

**ESP configuration:** `device_id` (default `esp8266-` + chip ID), URL `https://SEU-APP.vercel.app/api/readings` and `DEVICE_KEY` (the same Vercel variable).

**Request**

| Item | Value |
|---|---|
| Method | `POST` |
| Headers | `Content-Type: application/json` and `x-device-key: <DEVICE_KEY>` |
| Success | HTTP `200` with `{"ok":true}` |
| Errors | `400` (invalid body, with a `details` list), `401` (wrong key) and `500` (database error) |

**Body (JSON), 23 fields**

| # | Field | Type | Required | Accepts `null` | Validation | Use in the dashboard |
|---|---|---|---|---|---|---|
| 1 | `device_id` | string | **yes** | no | up to 32 characters: letters, numbers, `-` `_` `.` | identifies the ESP (creates it if missing) |
| 2 | `temperature` | number | **yes** | no | -40 to 85 °C | live, chart and alerts |
| 3 | `humidity` | number | **yes** | no | 0 to 100 % | live, chart and alerts |
| 4 | `city_id` | integer | no | **yes** | positive integer (accepts a number as text) | city for weather and forecast |
| 5 | `city_name` | string | no | no | up to 80 characters (may be empty) | city name in selectors |
| 6 | `ip` | string | no | no | IP characters only; otherwise discarded | address (link for admin) |
| 7 | `rssi` | integer | no | no | values above 0 become empty (the ESP8266 returns 31 without WiFi) | WiFi signal |
| 8 | `firmware` | string | no | no | up to 32 characters | version |
| 9 | `battery_active` | boolean | no | no | | battery active or inactive |
| 10 | `battery` | integer | no | no | 0 to 100 | battery percentage |
| 11 | `battery_voltage` | number | no | no | 0 to 5 V | battery voltage |
| 12 | `external_power` | boolean | no | **yes** | | `true` external power, `false` battery, `null` no UPS board |
| 13 | `sensor_ok` | boolean | no | no | absent = ok | `false`: reading is not stored and the dashboard warns |
| 14 | `uptime_s` | integer | no | no | ≥ 0 | uptime and restart detection |
| 15 | `reset_reason` | string | no | no | up to 40 characters | reason for the last restart |
| 16 | `free_heap` | integer | no | no | ≥ 0 (bytes) | free memory |
| 17 | `chip_id` | string | no | no | up to 16 characters | chip ID |
| 18 | `send_interval_s` | integer | no | no | > 0 | defines when the ESP goes offline |
| 19 | `display_on` | boolean | no | no | | OLED screen on |
| 20 | `rssi_pct` | integer | no | no | 0 to 100 | accepted and ignored (the dashboard calculates from `rssi`) |
| 21 | `lat` | number | no | **yes** | -90 to 90 | city latitude (firmware 3.3+) |
| 22 | `lon` | number | no | **yes** | -180 to 180 | city longitude (firmware 3.3+) |
| 23 | `charge_state` | string | no | **yes** | `battery`, `plugged`, `charging` or `full`; any other value becomes `null` | battery charge state (firmware 3.12+, `migration-v7.sql`) |

**Charge state (firmware 3.12+, `migration-v7.sql`):** with the battery and UPS board enabled, the ESP reports whether it is **on battery**, **plugged in**, **charging** or **fully charged**. The dashboard shows the state on the battery card (with a lightning bolt and the level pulsing while charging), in the power source row of the Device block and in the map balloon, and sends the "Bateria carregada" (Battery charged) notification when the state becomes `full` (it goes along with the power warnings, for those who also ticked the back-to-normal warnings). Without `migration-v7.sql`, readings are still accepted and only the charge state is not stored.

**City by coordinates (firmware 3.3+, `migration-v5.sql`):** with `lat` and `lon`, the dashboard queries weather and forecast by latitude/longitude (querying by ID is deprecated in OpenWeatherMap). If the ESP does not send `city_id` (city chosen by search or by coordinates only), the city is identified by a **negative internal code** calculated from the coordinates (rounded to ~1 km), and the city selector, history and weather work the same way. Without `migration-v5.sql`, readings are still accepted, but the weather of cities without ID does not appear.

Only fields **1 to 3** are required; the rest are optional, so an ESP with old firmware is still accepted. Unknown fields are ignored. The reading time is its **arrival at the server** (`created_at`).

**What the server does on receipt**
1. Checks `x-device-key` and validates the body (errors come back in `details`, saying which field is wrong).
2. Updates the ESP's latest state; if the `device_id` does not exist, **registers it automatically**.
3. Stores the reading in the history, **unless** `sensor_ok` is `false` (then the last good reading is kept).
4. Compares with the previous upload and detects **events**: external power lost or back, battery charged, sensor stopped or resumed reading, and unexpected restart (`uptime_s` lower than before with reason `Exception` or `Watchdog`).
5. Replies to the ESP and then checks the alerts and sends the notifications.

**Example**

```bash
curl -X POST "https://SEU-APP.vercel.app/api/readings" \
  -H "Content-Type: application/json" \
  -H "x-device-key: SUA_DEVICE_KEY" \
  -d '{"device_id":"esp8266-sala","temperature":24.5,"humidity":61.3,"city_id":3463011,"city_name":"Franca","ip":"192.168.0.50","rssi":-62,"firmware":"2.9","battery_active":true,"battery":83,"battery_voltage":4.02,"external_power":false,"charge_state":"battery","sensor_ok":true,"uptime_s":86400,"reset_reason":"Power on","free_heap":24120,"chip_id":"A1B2C3","send_interval_s":900,"display_on":true,"rssi_pct":76,"lat":-23.5475,"lon":-46.6361}'
```

> `uptime_s` returns to zero about every 49 days. If that coincides with a last restart recorded as exception or watchdog, the dashboard may report an unexpected restart that did not happen (rare).

---

## 🔗 API routes

**No login**

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/readings` | Receives the ESP reading (requires `x-device-key`) |
| POST | `/api/login` | Signs in (creates the main user on the first login) |
| GET | `/api/public/devices` | ESPs marked as public, with city coordinates (no IP, firmware, WiFi or battery) |
| GET | `/api/public/cities?device=ID` | Cities of a public ESP |
| GET | `/api/public/readings?device=ID&hours=24&city=CODE` | Readings of a public ESP |
| GET | `/api/public/weather?device=ID&city=CODE` | Current weather (only cities already sent by a public ESP) |
| GET | `/api/public/forecast?device=ID&city=CODE` | Forecast (same rule) |

**With login**

| Method | Route | Who | Purpose |
|---|---|---|---|
| GET | `/api/devices` | logged in | ESPs visible to the user |
| POST | `/api/devices` | admin | Registers an ESP |
| PATCH | `/api/devices/[id]` | with access to the ESP | Name and description (admin also sets whether it is public) |
| DELETE | `/api/devices/[id]` | admin | Deletes the ESP and its readings |
| GET | `/api/readings?device=ID&hours=24&city=CODE` | with access to the ESP | Readings of the period (up to 720 hours) |
| GET | `/api/cities?device=ID` | with access to the ESP | Cities already sent by the ESP |
| GET | `/api/weather?city=CODE` | logged in | Current weather, with the user's key |
| GET | `/api/forecast?city=CODE` | logged in | Forecast for the next 4 days |
| GET | `/api/mapa/LAYER/z/x/y` | logged in | OpenWeatherMap map tile (`temp`, `chuva`, `nuvens`, `vento` or `pressao`), with the user's key or, without one, the public page's. 10 min cache |
| GET / POST | `/api/users` | admin | Lists and creates users |
| PATCH / DELETE | `/api/users/[id]` | admin | Type, key, password, granted ESPs and deletion |
| GET / PATCH | `/api/me` | logged in | User data; changes key and password |
| POST | `/api/logout` | logged in | Signs out |
| GET | `/api/alerts` | logged in | User's alert rules |
| PUT / DELETE | `/api/alerts/[id]` | with access to the ESP | Saves or removes an ESP's rule |
| GET | `/api/push/config` | logged in | Notification public key |
| GET / POST / DELETE | `/api/push/subscribe` | logged in | Registers or removes this device |
| POST | `/api/push/test` | logged in | Sends a test notification |

---

## 💾 Database

| Table | Contents |
|---|---|
| `users` | Users, password hash, type (`admin` or `user`) and OpenWeatherMap key |
| `user_devices` | Which ESPs each normal user can see |
| `devices` | ESPs: name, description, whether public, IP, WiFi, battery, firmware, city, last reading and diagnostics (power, sensor, uptime, restart, memory, chip, interval and screen) |
| `readings` | History of temperature, humidity and city, with power, uptime, restart reason and free memory |
| `device_cities` | Cities already used by each ESP (feeds the selector) |
| `push_subscriptions` | Devices registered to receive notifications |
| `alert_rules` | Alert limits and events of each user for each ESP |
| `alert_state` | Which alerts are active and when the last warning was sent (avoids repetition) |
| `login_failures` | Recent wrong passwords (typed user, IP and time), for the attempt limit; deleted after 1 day |

The tables have **RLS enabled and no policy**: only the API, with the server key, accesses the data. The volume is small: with uploads every 15 min it is about 35 thousand readings per ESP per year.

---

## 🧩 Code customization

| Where | What it changes |
|---|---|
| `lib/owm.ts` → `FORECAST_DAYS` | How many forecast days to show (4; the free API covers up to 5) |
| `lib/owm.ts` → `revalidate: 300` | OpenWeatherMap server cache (5 min) |
| `lib/alerts.ts` → `DEFS` | Margin (`margin`) and time to repeat the warning (`remindHours`) of each alert |
| `lib/format.ts` → `isOnline` | Offline factor (2.5 times the interval) and default interval (900 s) |
| `lib/format.ts` → `batteryInfo` | Battery color ranges (green, yellow up to 40%, red up to 15%) |
| `lib/format.ts` → `wifiPct` | WiFi signal % formula |
| `lib/readingSchema.ts` | Limits validated on each API field |
| `app/api/readings/route.ts` → `ABNORMAL_RESET` | Which restart reasons count as unexpected |
| `components/Mapa.tsx` → `CAMADAS` | Map layers, names and legend colors |
| `components/Mapa.tsx` → `BRASIL` | Map center when no ESP has coordinates |
| `app/api/mapa/.../route.ts` → `max-age` | OpenWeatherMap layer cache (10 min) |
| `lib/lua.ts` → `FASES` | Moon phase names |
| `components/Dashboard.tsx` → `PERIODS` | Chart periods (24 h, 7 days, 30 days; maximum 720 hours in the API) |
| `lib/auth.ts` and `app/api/login/route.ts` | Session duration (7 days) |
| `lib/loginLimit.ts` → `JANELA_MIN`, `MAX_USUARIO_IP`, `MAX_IP` | Login attempt limit (15 min, 5 errors for the same user, 20 in total) |
| `lib/push.ts` | Warning validity (`TTL` of 1 h) |
| `app/globals.css` (variables at the top) | Light and dark theme colors |
| `public/icons/` | App and notification icons (`badge-96.png` must be only white with transparency) |

---

## 🔐 Security

- **Keys on the server only:** the Supabase key and the OpenWeatherMap keys never reach the browser. OpenWeatherMap keys appear masked in the interface.
- **Passwords:** stored with `scrypt` and salt; the session is a JWT in an `httpOnly` cookie, and the user type is read from the database on every request (changing the type or deleting the user takes effect immediately).
- **Single `DEVICE_KEY`:** whoever has it can send readings and create devices. Keep it safe and change it if it leaks (Vercel variable and firmware).
- **OpenWeatherMap keys in plain text in the database:** they are not shown back in the interface, but are stored unencrypted.
- **Login attempt limit (`migration-v6.sql`):** after **5 wrong passwords** for the same user, or **20 in total**, from the same IP within 15 min, that IP is **locked out for 15 min** (even with the right password), with the message "Muitas tentativas erradas. Tente de novo em X min." (Too many wrong attempts). The block is per IP, so a stranger cannot lock your account by typing its password wrong. Errors are kept in the `login_failures` table and deleted after 1 day. Without `migration-v6.sql`, login works without a limit and the Vercel log warns. The main user's password is compared in constant time. Still, use a strong password in `ADMIN_PASSWORD`.
- **Public page:** exposes only the marked ESPs, without IP, firmware, WiFi or battery. Weather queries only accept cities already sent by a public ESP, with a 5 min cache to protect the OpenWeatherMap quota.
- **Map:** OpenWeatherMap layers go through the server (`/api/mapa/...`, logged in only), so the key does not appear in the browser. The public map shows only the RainViewer radar and the public ESPs, at the **city** coordinates (not your home's).
- **IP link:** only clickable for admins and only for valid IP addresses; works only on the ESP's network.
- **Never publish keys in the repository.** `.gitignore` already ignores `.env`; check before pushing.

---

## 🩺 Troubleshooting

| Symptom | What to check |
|---|---|
| **`404 DEPLOYMENT_NOT_FOUND`** | Wrong address or failed deploy: check **Deployments** on Vercel |
| **API replies `400 invalid payload`** | The response has `details` with the wrong field (for example, `device_id` over 32 characters, temperature outside -40 to 85, or an empty body) |
| **API replies `401 unauthorized`** | `x-device-key` differs from Vercel's `DEVICE_KEY` |
| **API replies `500 db error`** | Wrong Supabase variables, missing *Redeploy* or migrations not run |
| **ESP does not appear** | Check the URL (`https`, ending in `/api/readings`) and `DEVICE_KEY`; the ESP appears by itself under **Dispositivos** on the first upload |
| **Normal user sees no ESP** | An admin must grant the ESPs under **Usuários** |
| **ESP shows offline** | No reading for more than 2.5 times the upload interval (37.5 min with 15 min) |
| **Chart with no data** | No reading in the period, or the selected city has no readings (old readings without a city only appear without a city) |
| **"O sensor parou de ler" warning (sensor stopped reading)** | The ESP sent `sensor_ok: false`; check the sensor wiring and power |
| **City weather unavailable** | OpenWeatherMap key not saved, rejected or too new (up to ~2 h to activate). If `/painel` shows the weather but the public page does not, set `OWM_PUBLIC_KEY` or save the key on the main user |
| **City weather does not appear** | The ESP has not sent `city_id` yet |
| **Too many wrong attempts** | The IP got the password wrong 5 times for the same user (or 20 in total) in 15 min: wait the time shown. To release it now, delete that IP's rows in the `login_failures` table (Supabase > Table Editor) |
| **ESP does not appear on the map** | The map uses the city coordinates: requires firmware 3.3+ and `migration-v5.sql` |
| **Map layer with no color or with a warning** | The warning above the map says why: no key, rejected key (new keys may take a few hours to enable maps) or OpenWeatherMap failure |
| **Radar with no color in some region** | There is no weather radar there in RainViewer's coverage, or it is not raining |
| **Sun and Moon without rise and set times** | The ESP has not sent the city coordinates yet (firmware 3.3+) |
| **Empty public page** | No ESP marked as public under **Dispositivos** |
| **Notifications do not arrive** | Check the `VAPID_*` variables and `migration-v3.sql`, use **Enviar teste** under Alerts and, on Android, disable aggressive battery saving for the browser |
| **Enabling notifications does not work on iPhone** | Install the app from the Home Screen and open it from there (iOS 16.4 or newer) |
| **Alert limits "do not save"** | Use a comma or a dot; the result message appears next to the ESP's Save button; check that `migration-v3.sql` and `migration-v4.sql` were run |
| **"Instalar app" button does not appear** | The browser only offers it over HTTPS and when the app is not installed yet; on iPhone use *Add to Home Screen* |
| **Forgot the main user's password** | Sign in with Vercel's `ADMIN_USER` and `ADMIN_PASSWORD`: the main user is restored at login |

---

## 📁 Repository structure

```
estacao-meteorologica-painel/
├── app/
│   ├── page.tsx                  # public page (home screen)
│   ├── painel/page.tsx           # dashboard with login
│   ├── devices/page.tsx          # devices
│   ├── users/page.tsx            # users and access (admin)
│   ├── account/page.tsx          # my account (OpenWeatherMap key and password)
│   ├── alerts/page.tsx           # notifications and alerts per ESP
│   ├── mapa/page.tsx             # weather map (radar and layers)
│   ├── sobre/page.tsx            # about the project, links and manual (GitHub README)
│   ├── login/page.tsx            # login
│   ├── manifest.ts               # PWA manifest
│   ├── layout.tsx, globals.css   # layout, fonts, theme
│   └── api/
│       ├── readings/             # ESP sends (POST) and dashboard queries (GET)
│       ├── login/, logout/, me/  # session and user data
│       ├── users/, users/[id]/   # user management (admin)
│       ├── devices/, devices/[id]/
│       ├── cities/, weather/, forecast/
│       ├── alerts/, alerts/[id]/ # alert rules
│       ├── push/                 # device registration, public key and test
│       ├── mapa/                 # OpenWeatherMap layers for the map (key on the server)
│       └── public/               # routes without login (public ESPs only)
├── components/                   # Dashboard, AppNav, PublicBar, Mapa, SolLua, Notifications, Battery,
│                                 # IpLink, StatusMsg, ThemeToggle, InstallButton, PwaRegister
├── lib/                          # auth, password, session, supabase, owm, readings, readingSchema,
│                                 # public, push, alerts, mask, format, city, lua (Sun and Moon), sobre (links and README)
├── esp8266/EnvioPainel.h         # old upload example (the full firmware already does this)
├── public/                       # sw.js, offline.html and app icons
├── middleware.ts                 # protects pages and API (except public page, login and readings POST)
├── next.config.mjs
├── schema.sql                    # new database
├── migration.sql                 # users, cities and access
├── migration-v2.sql              # public page (is_public)
├── migration-v3.sql              # push notifications and alerts
├── migration-v4.sql              # ESP diagnostics and alert events
├── migration-v5.sql              # city coordinates (lat/lon)
├── migration-v6.sql              # login attempt limit
├── migration-v7.sql              # battery charge state (charge_state)
├── .env.example
├── README.md
└── README.en.md
```

---

## 📜 Version history

| Version | Main changes |
|---|---|
| **1.0** | Next.js + Supabase dashboard on Vercel, `POST /api/readings` API, temperature and humidity charts (24 h, 7 and 30 days), WiFi and battery, login, ESP registration and automatic registration on the first upload |
| **1.1** | **Users** (admin and normal), OpenWeatherMap city saved with readings, city selector, city weather and **OpenWeatherMap key per user** |
| **1.2** | **Light and dark themes** with a weather look, **forecast for the next days**, readings with one decimal, upload every 15 min and memory of the last device and city |
| **1.3** | **Public page** as the home screen, **installable PWA**, feels-like temperature, dew point, period statistics, hourly averages and CSV export |
| **1.4** | **Push notifications** with temperature, humidity and battery alerts **per ESP** |
| **1.5** | IP shortcut to the ESP page (admins), masked keys and result messages next to the buttons |
| **1.6** | API with **20 fields** (ESP diagnostics), alert events (power, sensor and restart), validation with Zod and this README |
| **1.7** | API with **22 fields** (`lat` and `lon`, firmware 3.3+): weather and forecast queried **by coordinates** and cities **without `city_id`** accepted (internal code from the coordinates); `migration-v5.sql` |
| **1.8** | **New look in the style of the ESP `/config`**: sidebar with icons (bottom tabs on phones), large titles, cards in rows (label and value), on/off switches and system font; **Alerts** page separated from My account |
| **1.8.1** | **Device** block split into three cards (Identification, State and Operation) and alerts per ESP in lists, with field and unit on the right and aligned switches |
| **1.8.2** | Portuguese names: `estacao-meteorologica-painel` package and `esp8266/EnvioPainel.h` example (formerly `WeatherApi.h`); `package-lock.json` included |
| **1.9** | **Sun and Moon** on the dashboard and public page (phase drawing, illuminated %, moonrise, moonset, sunrise and sunset, next full and new Moon). New **Map** menu (`/mapa`): OpenStreetMap with dark theme, ESPs with balloons (temperature, humidity and, logged in, WiFi and battery with icons), animated **rain radar** (RainViewer) and, logged in, OpenWeatherMap temperature, rain, clouds, wind and pressure layers through the server; `/api/public/devices` sends the city coordinates |
| **1.9.1** | **Login attempt limit** (5 errors for the same user or 20 in total block the IP for 15 min, with the remaining time in the message), stored in the `login_failures` table (`migration-v6.sql`); main user's password compared in constant time |
| **1.10.0** | **About** page (`/sobre`, open to all): project summary, GitHub links (firmware, dashboard and profile) and online dashboard, and the firmware or dashboard **manual** (README read from GitHub, with 1 h cache, rendered with `react-markdown`, `remark-gfm` and `rehype-slug`). Link in the menu (Account → About; on phones under My account) and at the top of the public page |
| **1.11.0** | Battery **charge state** (firmware 3.12+, `charge_state` field, `migration-v7.sql`): on battery, plugged in, charging or full on the battery card (bolt and pulsing level while charging), in the power source row and in the map balloon; "Battery charged" notification. Without the new column, the dashboard keeps storing readings without the state |
| **1.12.0** | **Thermometer and humidity gauge** in the ESP Sensor block (`components/Termometro.tsx` and `Medidor.tsx`, the same drawing as the ESP pages): the thermometer fills from 0 to 50 °C colored by range, shows the minimum and maximum of the chosen period and the reading time; the half-circle gauge goes from 0 to 100 % with dry, comfortable and humid ranges, the needle and the comfort level from the dew point. Both animate on each new reading, in light and dark themes, and turn grey when the sensor fails |
| **1.12.1** | Gauge finishing (the same as on the ESPs): thermometer as a single shape, without the crossed outlines between tube and bulb, with the scale aligned to the liquid; the gauge numbers 0, 50 and 100 outside the arc and more readable |

---

## 🔮 Future ideas

- **ESP offline** alert (needs a scheduled task, such as Supabase cron).
- **Memory leak** detection from the `free_heap` trend (the history is already stored).
- City **air quality** and comparison between two ESPs.
- **Own key per ESP** instead of the single `DEVICE_KEY`.
- Encryption of the OpenWeatherMap keys in the database.
- Hourly summaries and cleanup of old readings, to keep the database small.
- **Remote configuration** of the ESP through the upload response (interval and city).
- **Telegram** notifications as an extra channel and **MQTT / Home Assistant**.

---

## 🙏 Credits and license

- Weather data and icons: [OpenWeatherMap](https://openweathermap.org/).
- Map: data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), radar by [RainViewer](https://www.rainviewer.com/), [Leaflet](https://leafletjs.com/) library and Sun and Moon calculation with [suncalc](https://github.com/mourner/suncalc).
- Database: [Supabase](https://supabase.com/). Hosting: [Vercel](https://vercel.com/).
- Libraries: [Next.js](https://nextjs.org/), [React](https://react.dev/), [Recharts](https://recharts.org/), [jose](https://github.com/panva/jose), [web-push](https://github.com/web-push-libs/web-push) and [Zod](https://zod.dev/).
- Font: the system's (no external fonts).
- Firmware: **ESP8266 Weather Station**, the companion of this dashboard.

This project is distributed under the **MIT license**. Include a `LICENSE` file at the repository root.

```
MIT License

Copyright (c) 2026 Luismar Pavani

Permission is hereby granted, free of charge, to any person obtaining a copy of this
software and associated documentation files, to deal in the Software without
restriction, including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense and/or sell copies of the Software, subject to the
conditions of the full text of the MIT license (https://opensource.org/licenses/MIT).
```
