# Pokémon: Rugby Town — Warwickshire Edition (CV21)

A Hi-Bit 2D Pokémon-style RPG recreation of **Rugby Town Centre, Warwickshire, UK**, compiled directly from real **OpenStreetMap** coordinates and calibrated against **Google Maps** so you can stroll through Rugby's actual curved streets, roundabouts, parks, and residential terraces — and walk straight inside **20 real shops, cafés, pubs, Rugby Central Shopping Centre, St Andrew's Parish Church, Rugby School, and local museums**.

**Play Live:** https://rugby-pokemon.paulthedev007.workers.dev

---

## Highlights & Features

- **True OpenStreetMap + Google Maps Street Layout (`240 × 232` tiles, ~4.5 m/tile):**
  - **149** merged Bézier-smoothed curved roads and pedestrian alleys with continuous Yorkstone sidewalks, UK double-yellow kerb markings, junction-trimmed dashed centerlines, and side-street give-way bars.
  - **3 exact-angle British Roundabouts** with tarmac rings, kerbs, clockwise UK road arrows, and landscaped floral islands:
    - Corporation St / Newbold Rd / Oliver St / Evreux Way (NW Roundabout)
    - Clifton Rd / Murray Rd / Whitehall Rd `B5414` (East Roundabout)
    - Hillmorton Rd `A428` / Whitehall Rd `B5414` (SE Roundabout)
  - **10 angle-aligned British Zebra Crossings** featuring standing 3/4 black-and-white striped **Belisha Beacons** with pulsing amber glass globes.
  - **350+ buildings** including **20 enterable shops & landmarks** plus **330+ Warwickshire residential homes** (Victorian red-brick terraces, Georgian townhouses, and Edwardian cottages) placed on actual OSM building footprints.
- **Google-Maps-Style Interactive Town Map (`M`):** Warm cream town core, sage-green parks, color-coded `A426` / `A428` / `B5414` / `B4642` route shields, 3D-shaded OSM building footprints, and one-click fast travel to key landmarks.
- **Hi-Bit Visual Polish & Living Atmosphere:**
  - 23 custom studio pixel-art PNG sprites (buildings, tiles, oaks, stalls, landmarks, battle backdrop) paired with Hi-Bit shaded character sprites and **22 Rugby townsfolk NPCs**.
  - **4 dynamic atmosphere & weather modes** (`DAY`, `GOLDEN`, `DUSK`, `DRIZZLE`) with sunlit morning motes, glowing Victorian hanging-basket lamps, lit Georgian/Victorian windows at dusk, pulsing amber Belisha Beacons, pub chimney smoke, fluttering Warwickshire park butterflies, town pigeons, and Caldecott Park pond lily pads & swimming mallards.
  - **6 Warwickshire pocket critters** to discover and battle in Caldecott Park, The Close, and Caldecott's Piece, plus a **20-Stamp Town Passport**, shops, inventory, and `localStorage` save support.

---

## Real Rugby Town Centre Streets & Walkable Places

- **Market Place & 1887 Jubilee Clock Tower** — Real-time clock hands, outdoor market stalls, **The Crown Pub**, and **Molino Coffee**.
- **Rugby Central Shopping Centre** *(Northwest of Clock Tower)* — Walkable indoor mall concourse housing **CeX**, **Superdrug**, **The Works**, **Grape Tree**, and **Cafe Coco**.
- **High Street** — **Hunt's Bookshop (9 High St)**, **Café Vin Cinq**, and **Rare Finds Gift Shop**.
- **Sheep Street** — **The Bull Rugby (28 Sheep St)**, **Sheep Street Cobblers** (unlocks **Cobbler Turbo Brogues**), **The Hideout Café**, and the **Sir Norman Lockyer** Blue Heritage Plaque.
- **Independent Quarter (Regent St, Bank St, Henry St & Castle St)** — **Bacco Lounge (16–18 Regent St)**, **The Rupert Brooke**, **Sass Lifestyle**, **Wild & Free (6 Bank St)**, and **Rugby Theatre**.
- **Church Street & Little Church Street** — **St Andrew's Parish Church** (landscaped churchyard, stained glass, pipe organ & healing vicar), **St Andrew's Gardens**, and **The Merchants Inn** (CAMRA real ale pub).
- **Little Elborow St & St Matthew's St** — **Rugby Art Gallery, Museum & Visitor Centre** (*Rugby Collection* art, Roman *Tripontium* artifacts, library & free critter healing) and the **Webb Ellis Rugby Football Museum** (1842 Gilbert workshop).
- **Lawrence Sheriff St, William Webb Ellis Statue & Rugby School ("The Close")** — Landscaped bronze statue lawn, manicured rugby pitch with white goalposts, and **Rugby School Hall** (friendly sparring challenge with Coach Ellis).
- **North Street, Evreux Way & Caldecott Park** — **The Courthouse Pub (23 North St)**, Victorian park bandstand, duck pond with lily pads & mallards, and tall grass meadows.
- **Clifton Rd, Hillmorton Rd, Railway Terrace & West Terraces** — Lawrence Sheriff School, Victorian red-brick terraced grids, Georgian villas along Horton Crescent / Barby Rd, and **Caldecott's Piece**.

---

## Controls

- **Move:** `WASD` or `Arrow Keys` (hold `Shift` to run)
- **Talk / Inspect / Buy:** `Space`, `Enter`, or `Z`
- **Town Map (with Fast Travel):** `M`
- **Cycle Atmosphere (`DAY` / `GOLDEN` / `DUSK` / `DRIZZLE`):** Click the HUD atmosphere button or open the Pause Menu
- **Pause Menu (Passport, Bag, RugbyDex, Weather, Save):** `X` or `Esc`

---

## Local Development, Build & Deploy

### Run Locally

```bash
npm run dev
```

Open **http://127.0.0.1:5173** in your browser.
*(Uses TypeScript `tsc` and Node's built-in `http` server in `server.mjs` — zero runtime dependencies.)*

### Build Static Bundle

```bash
npm run build
```

Compiles TypeScript into `dist/` and assembles the clean static bundle in `public/` via `scripts/build-public.mjs`.

### Deploy to Cloudflare Workers

```bash
npm run deploy
```

Builds `./public` and deploys static assets to Cloudflare Workers using `wrangler.jsonc`.

### Regenerate OpenStreetMap Data (Optional)

If you want to recompile `src/data/rugbyOsmData.ts` from fresh OpenStreetMap data for Rugby Town Centre:

```bash
mkdir -p data
curl -A "rugby-pokemon/1.0" \
  "https://api.openstreetmap.org/api/0.6/map?bbox=-1.2688,52.3674,-1.2528,52.3768" \
  -o data/rugby_osm_full.xml
node tools/compile_osm_rugby.mjs data/rugby_osm_full.xml
```

---

## Project Structure

```text
├── index.html                        # App shell & HUD frame
├── server.mjs                        # Zero-dependency local static dev server
├── wrangler.jsonc                    # Cloudflare Workers static assets config
├── assets/sprites/                   # 23 studio pixel-art buildings, tiles & props
├── scripts/build-public.mjs          # Builds ./public static deployment bundle
├── tools/
│   ├── compile_osm_rugby.mjs         # Compiles OSM XML into src/data/rugbyOsmData.ts
│   └── extract_sprites.mjs           # Chroma-key sprite extraction utility
└── src/
    ├── main.ts                       # Entry point & HUD bindings
    ├── types.ts                      # Core game & map types
    ├── styles.css                    # Retro GBA bezel & UI styling
    ├── audio/soundEngine.ts          # Web Audio API chiptune soundtrack & SFX
    ├── data/
    │   ├── rugbyOsmData.ts           # Compiled OSM roads, roundabouts, parks & footprints
    │   ├── overworld.ts              # Rugby Town overworld assembly, props & NPCs
    │   ├── interiors.ts              # 20 walkable shop, pub, church & museum interiors
    │   ├── critters.ts               # 6 Warwickshire pocket critters
    │   └── items.ts                  # Rugby shops, items & 20-stamp passport data
    ├── engine/game.ts                # Game loop, renderer, battles, Town Map & saves
    └── graphics/
        ├── characterAndCritters.ts   # Hi-Bit character & critter sprite renderer
        ├── terrainBlender.ts         # Curved vector roads, roundabouts & Belisha beacons
        ├── pixelArt.ts               # Procedural pixel-art tile & prop atlas
        └── spriteLibrary.ts          # PNG sprite loader & cache
```
