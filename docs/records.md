# Evidence records

The GitHub Pages workspace now also provides a local structured-record index.
Records entered through the dashboard are stored in that browser's
`localStorage` until a secure records service is connected. The dashboard
supports reports, scans, visits, and medication administrations, sorts them by
date, and preserves an optional HTTPS source link.

The backend `POST /api/chat` accepts an optional `records` array. Records are
scoped to the `case_id` in the same request; they are not persisted by that
scaffold.

```json
{
  "case_id": "demo-case-001",
  "messages": [{ "role": "user", "content": "What does the supplied report show?" }],
  "records": [
    {
      "id": "report-001",
      "case_id": "demo-case-001",
      "type": "report",
      "title": "Example report",
      "content": "Replace this text with approved, de-identified evidence.",
      "source": "Example source",
      "citation": "Example source, 2026-01-01"
    }
  ]
}
```

`id` and `content` are required. `source` and `citation` are preserved in the
response and supplied to the model for citations such as `[record:report-001]`.
Messages must use the `user` or `assistant` role; the agent system instructions
are managed by the API.
Records with a different `case_id` are rejected. Do not send real patient data
in development or commit credentials.

When `records` is omitted or empty, the API returns `status: "unavailable"` and
the agent is instructed not to claim access to reports, scans, or other EMR
data. A request for an item absent from supplied records should be reported as
not found by the agent.
