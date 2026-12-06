const conversation = document.querySelector("#conversation");
const form = document.querySelector("#chat-form");
const input = document.querySelector("#message-input");
const sendButton = document.querySelector(".send-button");
const caseInput = document.querySelector("#case-id");
const welcomeCase = document.querySelector("#welcome-case");
const suggestions = document.querySelector("#suggestions");
const configuredApiUrl = document.querySelector('meta[name="api-base-url"]')?.content.trim();
const apiUrl = configuredApiUrl || "/api/chat";

const history = [];

function addMessage(role, text) {
  const message = document.createElement("div");
  message.className = `message ${role === "user" ? "user-message" : "agent-message"}`;
  message.innerHTML = role === "user"
    ? `<div class="message-body"><div class="message-meta">You <time>now</time></div><p></p></div><div class="message-avatar">●</div>`
    : `<div class="message-avatar">✦</div><div class="message-body"><div class="message-meta">Evidence Agent <time>now</time></div><p></p></div>`;
  message.querySelector("p").textContent = text;
  conversation.appendChild(message);
  conversation.scrollTop = conversation.scrollHeight;
}

function setBusy(isBusy) {
  sendButton.disabled = isBusy;
  input.disabled = isBusy;
}

async function sendMessage(text) {
  const caseId = caseInput.value.trim();
  if (!caseId || !text.trim()) return;
  suggestions?.remove();
  addMessage("user", text.trim());
  history.push({ role: "user", content: text.trim() });
  input.value = "";
  setBusy(true);

  const typing = document.createElement("div");
  typing.className = "typing";
  typing.textContent = "Evidence Agent is reviewing the case";
  conversation.appendChild(typing);

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ case_id: caseId, messages: history }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "The agent could not respond.");
    const answer = payload.answer || payload.message;
    if (!answer) throw new Error("The agent returned no answer.");
    history.push({ role: "assistant", content: answer });
    addMessage("assistant", answer);
  } catch (error) {
    const note = document.createElement("div");
    note.className = "error-note";
    note.textContent = error.message || "Unable to reach the agent API.";
    conversation.appendChild(note);
  } finally {
    typing.remove();
    setBusy(false);
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 110)}px`;
});

caseInput.addEventListener("input", () => {
  welcomeCase.textContent = caseInput.value.trim() || "the active case";
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});

document.querySelector("#new-chat").addEventListener("click", () => window.location.reload());
