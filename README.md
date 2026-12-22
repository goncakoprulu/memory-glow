<div align="center">

# 🎄 MemoryGlow

**One memory, one ornament.**

*An interactive holiday memory tree for festive gatherings.*

![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![Cloudflare R2](https://img.shields.io/badge/Storage-R2-F38020)
![Tests](https://img.shields.io/badge/Tests-Integration%20%26%20Access%20Control-2E7156)
 
**Project by Gonca Köprülü**

</div>

![Illustrative tree projection with sample ornaments](docs/screenshots/projection-preview.jpg)

## In the room

![Lifestyle concept mockup showing the memory tree projected at a cozy holiday party](docs/screenshots/holiday-experience.jpg)

*AI-generated lifestyle mockup illustrating the intended experience, not a photograph from the actual event.*

## The idea

Instead of collecting event photos after the celebration, this project lets guests contribute in the moment. Each photo becomes an ornament on a shared Christmas tree projected during the event.

Participants scan a QR code, select their photos and submit them without creating an account. Organizers manage the tree and album from a separate, private screen.

## Experience

![MemoryGlow device showcase](docs/screenshots/project-showcase.jpg)

*Illustrative device mockup of the guest upload and organizer login interfaces.*

- **Guest uploader:** mobile-first photo submission; no account required.
- **Organizer screen:** private access, fullscreen projection and photo management.

## Features

- QR-based, account-free photo submissions with an event code.
- Client-side image resizing; up to six photos per submission.
- Separate upload-only service and protected organizer screen.
- Durable storage, automatic transfer and periodic refresh of tree ornaments.
- Fullscreen projection, private album, photo download and removal.
- Input validation, explicit sharing consent, server-side authorization, idempotent imports and duplicate prevention.

## Architecture

```mermaid
flowchart LR
    G["Guest phone"] -->|"Event code + JPEG"| U["Guest upload Worker"]
    U --> Q[("Private R2 inbox")]
    O["Authorized organizer"] --> P["Private projection Worker"]
    P -->|"Server-only bridge key"| U
    P --> M[("Private R2 album")]
    P --> T["Live memory tree"]
```

The guest interface never receives album records or photo URLs. A separate authorized server process transfers pending photos into the private album and removes the queued copy only after persistence. The projection site is additionally restricted at the hosting layer to approved organizers.

## Repository structure

```text
apps/
  guest-upload/         # Guest interface and submission API
  private-projection/   # Organizer interface, album and projection API
tests/                  # Authorization, upload and integration tests
docs/screenshots/       # Rebranded concept and device mockups; no event data
.env.example            # Runtime variable names; placeholder values only
```

## Local checks

Requires Node.js 20+.

```sh
npm test
```

The tests use in-memory storage and synthetic JPEG bytes. They cover invalid codes, upload-only guest access, protected photo retrieval, organizer deletion and transfer without duplicate ornaments.

## Deployment notes

The production implementation uses two Worker ESM services with separate R2 bindings: `INBOX` and `MEMORIES`. Their runtime variables are shown in `.env.example`. A compatible private hosting access policy is required for the organizer service. Keep real codes, service secrets and participant photos outside the repository.

This repository contains source and documentation, not a public link to the event album.

---

Designed and developed under the project direction of **Gonca Köprülü** · İzmir, Türkiye.
