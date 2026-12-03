# MultiWork backend (optional)

The website does all of its PDF work in the browser, so it runs without this
service. This backend exists for the jobs that genuinely need a server — CPU
heavy compression, password encryption/decryption, merging many large files and
OCR — and it is stateless: uploads are handled in memory and never written to
disk or logged.

## Run it

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

Open <http://127.0.0.1:8000/docs> for the interactive API reference.

## Endpoints

| Method | Path                 | Body                        | Returns            |
| ------ | -------------------- | --------------------------- | ------------------ |
| GET    | `/health`            | —                           | `{"status":"ok"}`  |
| POST   | `/api/merge`         | `files[]` (2+ PDFs)         | merged PDF         |
| POST   | `/api/compress`      | `file`                      | compressed PDF     |
| POST   | `/api/protect`       | `file`, `password`          | encrypted PDF      |
| POST   | `/api/unlock`        | `file`, `password`          | decrypted PDF      |
| POST   | `/api/pdf-to-images` | `file`, `dpi`, `fmt`        | first page as image |

`/api/pdf-to-images` needs the optional `pymupdf` dependency.

## Deploying

Any Python host works: Render, Railway, Fly.io, a small VPS, or a Vercel Python
function. It **cannot** run on Cloudflare Workers (the runtime used by Freebuff
Sites), which is why the live site keeps every tool client-side.

When it is deployed, set `PDF_API_URL` in the frontend environment to its public
origin and add the site origin to `ALLOWED_ORIGINS` here.

## Notes

- `MAX_UPLOAD_MB` (default `80`) caps a single upload.
- No database is used on purpose: storing other people's documents creates a
  retention and deletion obligation that a converter does not need.
