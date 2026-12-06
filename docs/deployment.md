# Deployment

The site is a static GitHub Pages frontend. The evidence agent runs as a
persistent Node.js service using the GitHub Copilot SDK. It exposes
`POST /api/chat` and `GET /health`, keeps Copilot sessions isolated by
`case_id`, and does not persist uploaded records.

## Render setup

1. Import `snagrath-sys/joythi-case-file` into Render using the included
   `render.yaml`.
2. Set `COPILOT_GITHUB_TOKEN` to a GitHub token authorized for Copilot use.
3. Optionally set `COPILOT_MODEL` (defaults to `gpt-5.4`).
4. Copy the Render service URL and set the `api-base-url` meta tag in
   `index.html` to `<render-url>/api/chat`.
5. Connect a records service or ingestion worker that sends approved,
   de-identified evidence records in the `records` array described in
   [`records.md`](records.md).

The API includes CORS headers for the frontend-to-service connection. Do not
put a GitHub token in the frontend or GitHub Pages files.

## Vercel Blob file storage

The report form uploads demo PDFs and text files to the Vercel `/api/upload`
function. To enable it:

1. In the Vercel project, open **Storage → Create Storage → Blob**.
2. Create and connect a Blob store to the project.
3. Add the read-write token environment variable when prompted.
4. Redeploy the project.

The current upload route uses a **public** Blob store because this phase is
limited to synthetic/demo files. Change `access: "public"` to `access:
"private"` and add authentication and authorized download routes before storing
real patient records. A private Blob URL cannot be opened directly by an
unauthenticated browser.

## Security boundary

This scaffold does not store patient records, process DICOM files, authenticate
users, or implement authorization. Add identity, case-level access control,
audit logging, encrypted storage, and a reviewed document/image extraction
service before connecting real clinical data.
