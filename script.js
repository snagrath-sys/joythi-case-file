const STORAGE_KEY = "jyothi-case-emr-records-v1";
const CASE_KEY = "jyothi-case-emr-case-id";

const timeline = document.querySelector("#timeline");
const sourceList = document.querySelector("#source-list");
const caseInput = document.querySelector("#case-id");
const filter = document.querySelector("#timeline-filter");
const dialog = document.querySelector("#record-dialog");
const form = document.querySelector("#record-form");
const typeInput = document.querySelector("#record-type");
const medicationField = document.querySelector("#medication-field");
const statusField = document.querySelector("#status-field");

const demoRecords = [
  {
    id: "demo-report",
    type: "report",
    date: "2025-01-08",
    title: "Example: laboratory report",
    summary: "Demo record only. Replace this entry with the source wording from an approved report.",
    source: "",
    demo: true,
  },
  {
    id: "demo-medication",
    type: "medication",
    date: "2025-01-10",
    title: "Example: medication administration",
    medication: "Medication name — dose — route",
    status: "Administered",
    summary: "Demo record only. Replace with the documented administration details.",
    source: "",
    demo: true,
  },
  {
    id: "demo-scan",
    type: "scan",
    date: "2025-01-14",
    title: "Example: imaging study",
    summary: "Demo record only. Replace with the study date, series, findings, measurements, and review status.",
    source: "",
    demo: true,
  },
];

let records = loadRecords();

function loadRecords() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
  return demoRecords;
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function formatDate(value) {
  if (!value) return "Date not recorded";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(`${value}T00:00:00`));
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  }[character]));
}

function safeSourceUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function typeLabel(type) {
  return { report: "Report", scan: "Scan", medication: "Medication", visit: "Visit" }[type] || "Record";
}

function typeIcon(type) {
  return { report: "▤", scan: "◉", medication: "＋", visit: "⌂" }[type] || "•";
}

function sortedRecords() {
  return [...records].sort((a, b) => `${b.date}-${b.id}`.localeCompare(`${a.date}-${a.id}`));
}

function renderSummary() {
  const count = records.length;
  const medications = records.filter((record) => record.type === "medication").length;
  const dates = records.map((record) => record.date).filter(Boolean).sort();
  document.querySelector("#record-count").textContent = count;
  document.querySelector("#medication-count").textContent = medications;
  document.querySelector("#date-span").textContent = dates.length ? `${dates.length} date${dates.length === 1 ? "" : "s"}` : "—";
  document.querySelector("#date-span-note").textContent = dates.length > 1
    ? `${formatDate(dates[dates.length - 1])} to ${formatDate(dates[0])}`
    : "Add dated records";

  const latest = sortedRecords()[0];
  const types = [...new Set(records.map((record) => typeLabel(record.type).toLowerCase()))];
  document.querySelector("#history-summary").textContent = count
    ? `${count} source-linked ${count === 1 ? "record" : "records"} currently span ${types.join(", ")}.${latest ? ` Latest entry: ${latest.title} (${formatDate(latest.date)}).` : ""}`
    : "No records have been added yet.";
  document.querySelector("#summary-note").textContent = count
    ? "This is a structured index, not a clinical conclusion. Verify each fact against its linked source."
    : "Add a report, scan, visit, or medication to begin building the summary.";
}

function renderTimeline() {
  const selected = filter.value;
  const visible = sortedRecords().filter((record) => selected === "all" || record.type === selected);
  if (!visible.length) {
    timeline.innerHTML = `<div class="empty-state"><span>⌁</span><strong>No ${selected === "all" ? "" : typeLabel(selected).toLowerCase() + " "}records yet.</strong><p>Add a record to place it on the case timeline.</p></div>`;
    return;
  }
  timeline.innerHTML = visible.map((record) => `
    <article class="timeline-entry ${record.demo ? "is-demo" : ""}">
      <div class="timeline-marker ${escapeHtml(record.type)}">${typeIcon(record.type)}</div>
      <div class="timeline-content">
        <div class="timeline-meta"><span>${typeLabel(record.type)}</span><time>${formatDate(record.date)}</time>${record.demo ? '<em>Demo</em>' : ""}</div>
        <h3>${escapeHtml(record.title)}</h3>
        ${record.medication ? `<p class="medication-detail"><strong>${escapeHtml(record.medication)}</strong>${record.status ? ` · ${escapeHtml(record.status)}` : ""}</p>` : ""}
        <p>${escapeHtml(record.summary)}</p>
        <div class="entry-actions">
          ${record.source ? `<a href="${escapeHtml(record.source)}" target="_blank" rel="noreferrer">Open source ↗</a>` : '<span class="no-source">No source link</span>'}
          <button type="button" data-delete="${escapeHtml(record.id)}">Remove</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderSources() {
  const sources = sortedRecords().filter((record) => record.source);
  sourceList.innerHTML = sources.length ? sources.map((record) => `
    <a class="source-item" href="${escapeHtml(record.source)}" target="_blank" rel="noreferrer">
      <span class="source-icon ${escapeHtml(record.type)}">${typeIcon(record.type)}</span>
      <span><strong>${escapeHtml(record.title)}</strong><small>${typeLabel(record.type)} · ${formatDate(record.date)}</small></span>
      <span class="source-arrow">↗</span>
    </a>
  `).join("") : `<div class="source-empty">No linked reports or scans yet.<br />Add a source URL when saving a record.</div>`;
}

function render() {
  renderSummary();
  renderTimeline();
  renderSources();
}

function updateConditionalFields() {
  const isMedication = typeInput.value === "medication";
  medicationField.hidden = !isMedication;
  statusField.hidden = !isMedication;
  document.querySelector("#record-medication").required = isMedication;
}

function openDialog() {
  form.reset();
  document.querySelector("#record-date").value = new Date().toISOString().slice(0, 10);
  updateConditionalFields();
  dialog.showModal();
}

document.querySelector("#open-add-record").addEventListener("click", openDialog);
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => dialog.close());
typeInput.addEventListener("change", updateConditionalFields);
filter.addEventListener("change", renderTimeline);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  records.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: typeInput.value,
    date: document.querySelector("#record-date").value,
    title: document.querySelector("#record-title").value.trim(),
    medication: document.querySelector("#record-medication").value.trim(),
    status: document.querySelector("#record-status").value,
    summary: document.querySelector("#record-summary").value.trim(),
    source: safeSourceUrl(document.querySelector("#record-source").value.trim()),
  });
  saveRecords();
  render();
  dialog.close();
});

timeline.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  records = records.filter((record) => record.id !== button.dataset.delete);
  saveRecords();
  render();
});

document.querySelector("#reset-demo").addEventListener("click", () => {
  records = demoRecords;
  saveRecords();
  render();
});

caseInput.value = localStorage.getItem(CASE_KEY) || "jyothi";
caseInput.addEventListener("input", () => localStorage.setItem(CASE_KEY, caseInput.value.trim() || "jyothi"));
updateConditionalFields();
render();
