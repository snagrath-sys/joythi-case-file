# Deployment

The site is a static GitHub Pages frontend. The evidence agent runs as a Vercel
serverless function at `POST /api/chat`; it is not a long-running process and
does not persist records.

## Vercel setup

1. Import `snagrath-sys/joythi-case-file` into Vercel.
2. Set the project root to the repository root and deploy with the default
   settings.
3. Create a GitHub fine-grained personal access token with the **Models:
   read** permission. Store it in Vercel as `GITHUB_TOKEN`.
4. Optionally add `GITHUB_MODEL` (defaults to `openai/gpt-4.1`) or
   `GITHUB_MODELS_ENDPOINT` for an organization endpoint.
5. Connect a records service or ingestion worker that sends approved,
   de-identified evidence records in the `records` array described in
   [`records.md`](records.md).

The GitHub Pages frontend calls `/api/chat` by default. If the API is hosted on
another domain, set the `api-base-url` meta tag in `index.html` to the full
Vercel endpoint, for example
`https://your-project.vercel.app/api/chat`. The API includes CORS headers for
this frontend-to-API connection. Do not put an OpenAI key in the frontend or
GitHub Pages files.

## Creating the GitHub token

Open GitHub **Settings → Developer settings → Fine-grained personal access
tokens → Generate new token**. Limit repository access to
`snagrath-sys/joythi-case-file`, grant **Models: read**, copy the token once,
and add it to Vercel as a **Secret** named `GITHUB_TOKEN`. Never commit it or
paste it into the chat.

## Security boundary

This scaffold does not store patient records, process DICOM files, authenticate
users, or implement authorization. Add identity, case-level access control,
audit logging, encrypted storage, and a reviewed document/image extraction
service before connecting real clinical data.
