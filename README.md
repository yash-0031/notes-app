# NoteShare Frontend

This directory contains the Expo web frontend for NoteShare.

## Run With Docker

Use this Docker setup when you want to run only the frontend from this directory.

```bash
cd /Users/mavenik/Documents/Personal/NoteShare/notes-app
cp .env.example .env
docker compose up --build
```

By default, the frontend is built against:

- `API_BASE_URL=http://localhost:5001/api/v1`

That matches the standalone backend compose in:

- `/Users/mavenik/Documents/Personal/NoteShare/notes-app-backend`

If your backend is running somewhere else, update `.env` before building:

```env
API_BASE_URL=http://localhost:5001/api/v1
FRONTEND_PORT=3000
```

Then open:

- Frontend: [http://localhost:3000](http://localhost:3000)

## Notes

- This compose file only runs the frontend container.
- Because the app is exported as a static web build, changing `API_BASE_URL` requires rebuilding the image.
- If you want the full stack in one command, use the root compose file in:
  - `/Users/mavenik/Documents/Personal/NoteShare/docker-compose.yml`
