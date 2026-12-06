import { put } from "@vercel/blob";

const MAX_FILE_SIZE = 15 * 1024 * 1024;

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "PUT, OPTIONS",
    },
  });
}

function safeSegment(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80) || "case";
}

export async function PUT(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    const caseId = form.get("case_id");

    if (!(file instanceof File)) {
      return json({ error: { code: "missing_file", message: "A file is required." } }, 400);
    }
    if (typeof caseId !== "string" || !caseId.trim()) {
      return json({ error: { code: "missing_case_id", message: "case_id is required." } }, 400);
    }
    if (file.size > MAX_FILE_SIZE) {
      return json({ error: { code: "file_too_large", message: "Files must be 15 MB or smaller." } }, 413);
    }

    const blob = await put(
      `cases/${safeSegment(caseId)}/${Date.now()}-${safeSegment(file.name)}`,
      file,
      {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type || "application/octet-stream",
      },
    );

    return json({
      pathname: blob.pathname,
      url: blob.url,
      contentType: file.type || "application/octet-stream",
      size: file.size,
    });
  } catch (error) {
    return json({
      error: {
        code: "upload_failed",
        message: error instanceof Error ? error.message : "The file upload failed.",
      },
    }, 502);
  }
}

export function OPTIONS() {
  return json({}, 204);
}
