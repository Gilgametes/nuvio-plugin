# Nuvio Source Plugin Manager

A sleek, dark-themed plugin dashboard for managing streaming & download sources in the Nuvio ecosystem.

## 🚀 Integrated Sources

| Source | Type | URL |
|--------|------|-----|
| RiveStream | Streaming | rivestream.org |
| Filmex | Movies & TV | filmex.to |
| AnimePahe | Anime | animepahe.si |
| DDLBase | Direct Downloads | ddlbase.com |
| XD Movies | Movies | xdmovies.site |
| 4KHDHub | 4K/HD Content | 4khdhub.fans |
| ModList UHD | UHD Movies | modlist.in |

## 📦 Local Development

```bash
npm install
npm run dev
```

## 🏗️ Build

```bash
npm run build
```

The output is a single `dist/index.html` file.

## 🌐 Deploy

### Option A: Vercel (Recommended)
1. Push this repo to GitHub
2. Go to https://vercel.com → "New Project" → Import repo
3. Click Deploy (config auto-detected from `vercel.json`)

### Option B: Netlify
1. Go to https://app.netlify.com/drop
2. Drag & drop the `dist` folder
3. Done! (or connect GitHub for auto-deploys via `netlify.toml`)

### Option C: Cloudflare Pages
1. Push to GitHub
2. Go to https://pages.cloudflare.com
3. Connect repo → Build command: `npm run build` → Output: `dist`

### Option D: Static hosting
The build produces a single HTML file. Upload `dist/index.html` anywhere.
