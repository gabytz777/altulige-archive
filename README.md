# altulige archive

Searchable archive of every @altulige post, reply, quote and thread.

- `raw/` – the monthly text exports (source of truth)
- `build.mjs` – parses `raw/*.txt` into `public/posts.json`
- `public/` – the static site

```
node build.mjs          # after adding/replacing exports in raw/
npx wrangler dev        # local preview
npx wrangler deploy     # publish to Cloudflare
```
