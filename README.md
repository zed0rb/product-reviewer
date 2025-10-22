# ENV Setup

Create `.env.local` in the project root:

```env
# PocketBase base URL (no trailing slash)
VITE_PB_URL=http://127.0.0.1:8090
```

Restart dev server after changes:

```bash
npm run dev
```

> Collection names are defined in code (`src/config/env.ts`), not in env.