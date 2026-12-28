# Abdallah Shehawey — Portfolio

Personal portfolio of an Embedded Software Engineer & PCB Designer: projects, resume, and skills across firmware, KiCad PCB design, RTOS, and V2X systems.

**Live**: [abdallahshehawey.vercel.app](https://abdallahshehawey.vercel.app)

## Tech Stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) + shadcn/ui
- [Framer Motion](https://www.framer.com/motion/) for page and tab transitions
- Deployed on [Vercel](https://vercel.com/) (SPA rewrite configured in `vercel.json`)

## Development

```sh
npm i          # install dependencies
npm run dev    # start dev server on http://localhost:8080
npm run build  # production build into dist/
```

## Structure

- `src/pages/` — the five routed tabs: Home, Projects, Resume, Skills, Contact
- `src/components/` — navbar, hero, footer, and shared UI
- `src/data/` — centralized content (nav items, projects, resume data)
- `api/contact.ts` — Vercel Function that mails the contact form through Resend; needs `RESEND_API_KEY` in the Vercel project

## GitHub Container Registry

The publish workflow builds and checks a Linux amd64 image on each push to `main`.

```sh
docker run --rm -p 8080:80 ghcr.io/abdallah-shehawey/abdallahshehawey:latest
```

Open http://localhost:8080. `latest` follows main; `sha-<commit>` identifies a build. The image serves the static site only: without the mail function, the contact form offers email and WhatsApp instead.
