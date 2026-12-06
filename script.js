const STORAGE_KEY = "jyothi-case-emr-records-v1";
const CASE_KEY = "jyothi-case-emr-case-id";

const timeline = document.querySelector("#timeline");
const timelinePlot = document.querySelector("#timeline-plot");
const sourceList = document.querySelector("#source-list");
const caseInput = document.querySelector("#case-id");
const filter = document.querySelector("#timeline-filter");
const dialog = document.querySelector("#record-dialog");
const form = document.querySelector("#record-form");
const typeInput = document.querySelector("#record-type");
const medicationField = document.querySelector("#medication-field");
const statusField = document.querySelector("#status-field");
const deviceField = document.querySelector("#device-field");
const severityField = document.querySelector("#severity-field");
const detailField = document.querySelector("#detail-field");
const historyGraph = document.querySelector("#history-graph");
const selectedDay = document.querySelector("#selected-day");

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
  {
    id: "demo-symptom",
    type: "symptom",
    date: "2025-01-12",
    title: "Example: hand tremor",
    severity: "Moderate",
    summary: "Demo record only. Add the patient's description, timing, triggers, and impact.",
    source: "",
    demo: true,
  },
];

let records = loadRecords();
let selectedDate = sortedDates()[0] || new Date().toISOString().slice(0, 10);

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
  return {
    report: "Report", scan: "Scan", medication: "Medication", visit: "Visit",
    symptom: "Symptom", device: "Device reading", procedure: "Procedure", other: "Other",
  }[type] || "Record";
}

function typeIcon(type) {
  return {
    report: "▤", scan: "◉", medication: "＋", visit: "⌂",
    symptom: "⌁", device: "⌁", procedure: "✚", other: "•",
  }[type] || "•";
}

function sortedRecords() {
  return [...records].sort((a, b) => `${b.date}-${b.id}`.localeCompare(`${a.date}-${a.id}`));
}

function sortedDates() {
  return [...new Set(records.map((record) => record.date).filter(Boolean))].sort();
}

function recordsForDate(date) {
  return sortedRecords().filter((record) => record.date === date);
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
    ? `${count} structured ${count === 1 ? "record" : "records"} currently span ${types.join(", ")}.${latest ? ` Latest entry: ${latest.title} (${formatDate(latest.date)}).` : ""}`
    : "No records have been added yet.";
  document.querySelector("#summary-note").textContent = count
    ? "This is a structured index, not a clinical conclusion. Verify each fact against its linked source."
    : "Add a report, scan, visit, or medication to begin building the summary.";
}

function renderTimeline() {
  const selected = filter.value;
  const visible = sortedRecords().filter((record) => selected === "all" || record.type === selected);
  renderTimelinePlot(visible);
  if (!visible.length) {
    timeline.innerHTML = `<div class="empty-state"><span>⌁</span><strong>No ${selected === "all" ? "" : typeLabel(selected).toLowerCase() + " "}records yet.</strong><p>Add a record to place it on the case timeline.</p></div>`;
    return;
  }
  timeline.innerHTML = visible.map((record) => `
    <article class="timeline-entry ${record.demo ? "is-demo" : ""}" data-record-id="${escapeHtml(record.id)}">
      <div class="timeline-marker ${escapeHtml(record.type)}">${typeIcon(record.type)}</div>
      <div class="timeline-content">
        <div class="timeline-meta"><span>${typeLabel(record.type)}</span><time>${formatDate(record.date)}</time>${record.demo ? '<em>Demo</em>' : ""}</div>
        <h3>${escapeHtml(record.title)}</h3>
        ${record.medication ? `<p class="medication-detail"><strong>${escapeHtml(record.medication)}</strong>${record.status ? ` · ${escapeHtml(record.status)}` : ""}</p>` : ""}
        ${record.device ? `<p class="medication-detail"><strong>${escapeHtml(record.device)}</strong></p>` : ""}
        ${record.detail ? `<p class="medication-detail">${escapeHtml(record.detail)}${record.severity ? ` · ${escapeHtml(record.severity)}` : ""}</p>` : ""}
        <p>${escapeHtml(record.summary)}</p>
        <div class="entry-actions">
          ${record.source ? `<a href="${escapeHtml(record.source)}" target="_blank" rel="noreferrer">Open source ↗</a>` : '<span class="no-source">No source link</span>'}
          <button type="button" data-delete="${escapeHtml(record.id)}">Remove</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderHistoryGraph() {
  const dates = sortedDates();
  if (!dates.length) {
    historyGraph.innerHTML = `<div class="graph-empty">Add a dated record to start the medical history graph.</div>`;
    selectedDay.innerHTML = "";
    return;
  }
  if (!dates.includes(selectedDate)) selectedDate = dates[dates.length - 1];
  historyGraph.innerHTML = dates.map((date, index) => {
    const dayRecords = recordsForDate(date);
    const isSelected = date === selectedDate;
    return `
      <button class="graph-date ${isSelected ? "is-selected" : ""}" type="button"
        data-date="${escapeHtml(date)}" aria-pressed="${isSelected}">
        <span class="graph-date-label">${formatDate(date)}</span>
        <span class="graph-node">${dayRecords.length}</span>
        <span class="graph-date-count">${dayRecords.length === 1 ? "1 entry" : `${dayRecords.length} entries`}</span>
      </button>
      ${index < dates.length - 1 ? '<span class="graph-connector" aria-hidden="true"></span>' : ""}
    `;
  }).join("");
  renderSelectedDay();
}

function renderSelectedDay() {
  const dayRecords = recordsForDate(selectedDate);
  selectedDay.innerHTML = `
    <div class="selected-day-heading">
      <div>
        <span class="eyebrow">Selected day</span>
        <h3>${formatDate(selectedDate)}</h3>
      </div>
      <span class="selected-day-count">${dayRecords.length} ${dayRecords.length === 1 ? "entry" : "entries"}</span>
    </div>
    <div class="day-record-list">
      ${dayRecords.length ? dayRecords.map((record) => `
        <div class="day-record">
          <span class="day-record-icon ${escapeHtml(record.type)}">${typeIcon(record.type)}</span>
          <span><strong>${escapeHtml(record.title)}</strong><small>${typeLabel(record.type)}${record.detail ? ` · ${escapeHtml(record.detail)}` : ""}${record.device ? ` · ${escapeHtml(record.device)}` : ""}</small></span>
        </div>
      `).join("") : '<p class="day-empty">Nothing has been logged for this date yet.</p>'}
    </div>
  `;
}

function renderTimelinePlot(visible) {
  if (!visible.length) {
    timelinePlot.innerHTML = `<div class="plot-empty">Add dated records to plot the case chronology.</div>`;
    return;
  }
  const dates = visible.map((record) => new Date(`${record.date}T00:00:00`).getTime()).filter(Number.isFinite);
  const first = Math.min(...dates);
  const last = Math.max(...dates);
  const range = Math.max(last - first, 86_400_000);
  const ticks = [...new Set(visible.map((record) => record.date))].sort();
  const tickMarkup = ticks.map((date) => {
    const position = ((new Date(`${date}T00:00:00`).getTime() - first) / range) * 100;
    return `<span class="plot-tick" style="left:${position}%"><i></i><b>${formatDate(date)}</b></span>`;
  }).join("");
  const lanes = ["report", "scan", "medication", "visit"];
  const laneMarkup = lanes.map((lane) => {
    const events = visible.filter((record) => record.type === lane);
    const nodes = events.map((record) => {
      const position = ((new Date(`${record.date}T00:00:00`).getTime() - first) / range) * 100;
      return `<button class="plot-node ${lane}" data-focus="${escapeHtml(record.id)}" style="left:${position}%" title="${escapeHtml(record.title)}"><span>${typeIcon(lane)}</span></button>`;
    }).join("");
    return `<div class="plot-lane"><label>${typeLabel(lane)}</label><div class="plot-track">${nodes}</div></div>`;
  }).join("");
  timelinePlot.innerHTML = `<div class="plot-axis">${tickMarkup}</div>${laneMarkup}`;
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
  renderHistoryGraph();
  renderTimeline();
  renderSources();
}

function updateConditionalFields() {
  const isMedication = typeInput.value === "medication";
  const isSymptom = typeInput.value === "symptom";
  const isDevice = typeInput.value === "device";
  medicationField.hidden = !isMedication;
  statusField.hidden = !isMedication;
  deviceField.hidden = !isDevice;
  severityField.hidden = !isSymptom;
  detailField.hidden = isMedication || isDevice;
  document.querySelector("#record-medication").required = isMedication;
}

function openDialog(date = "") {
  form.reset();
  document.querySelector("#record-date").value = date || new Date().toISOString().slice(0, 10);
  updateConditionalFields();
  dialog.showModal();
}

document.querySelector("#open-add-record").addEventListener("click", openDialog);
document.querySelector("#add-date-record").addEventListener("click", () => openDialog(selectedDate));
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
    device: document.querySelector("#record-device").value.trim(),
    severity: document.querySelector("#record-severity").value,
    detail: document.querySelector("#record-detail").value.trim(),
    summary: document.querySelector("#record-summary").value.trim(),
    source: safeSourceUrl(document.querySelector("#record-source").value.trim()),
  });
  selectedDate = document.querySelector("#record-date").value;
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

timelinePlot.addEventListener("click", (event) => {
  const node = event.target.closest("[data-focus]");
  if (!node) return;
  document.querySelector(`[data-record-id="${CSS.escape(node.dataset.focus)}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
});

historyGraph.addEventListener("click", (event) => {
  const dateButton = event.target.closest("[data-date]");
  if (!dateButton) return;
  selectedDate = dateButton.dataset.date;
  renderHistoryGraph();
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
