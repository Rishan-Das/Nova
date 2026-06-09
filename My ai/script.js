const chatWindow = document.querySelector("#chatWindow");
const chatForm = document.querySelector("#chatForm");
const messageInput = document.querySelector("#messageInput");
const newChatButton = document.querySelector("#newChatButton");
const clearChatButton = document.querySelector("#clearChatButton");
const toneSelect = document.querySelector("#toneSelect");
const menuButton = document.querySelector("#menuButton");
const sidebarBackdrop = document.querySelector("#sidebarBackdrop");
const themeToggle = document.querySelector("#themeToggle");
const themeText = document.querySelector("#themeText");
const welcomePanel = document.querySelector("#welcomePanel");
const featureStrip = document.querySelector("#featureStrip");
const authButton = document.querySelector("#authButton");
const settingsButton = document.querySelector("#settingsButton");
const accountButton = document.querySelector("#accountButton");
const authModal = document.querySelector("#authModal");
const settingsModal = document.querySelector("#settingsModal");
const authForm = document.querySelector("#authForm");
const googleButton = document.querySelector("#googleButton");
const guestButton = document.querySelector("#guestButton");
const settingsForm = document.querySelector("#settingsForm");
const authEmail = document.querySelector("#authEmail");
const authPassword = document.querySelector("#authPassword");
const displayNameInput = document.querySelector("#displayNameInput");
const dobInput = document.querySelector("#dobInput");
const settingsEmailInput = document.querySelector("#settingsEmailInput");
const bioInput = document.querySelector("#bioInput");
const apiProviderInput = document.querySelector("#apiProviderInput");
const apiModelInput = document.querySelector("#apiModelInput");
const apiKeyInput = document.querySelector("#apiKeyInput");
const profileInput = document.querySelector("#profileInput");
const profilePreview = document.querySelector("#profilePreview");
const profileInitial = document.querySelector("#profileInitial");
const accountName = document.querySelector("#accountName");
const accountEmail = document.querySelector("#accountEmail");
const navItems = document.querySelectorAll(".nav-item[data-mode]");
const quickCards = document.querySelectorAll(".quick-card");
const closeModalButtons = document.querySelectorAll("[data-close-modal]");
const navStatus = document.querySelector(".nav-status");
const chatHistory = [];
const API_SETTINGS_KEY = "novaApiSettings";
const directApiDefaults = {
  groq: {
    model: "llama-3.1-8b-instant",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
  },
  nvidia: {
    model: "nvidia/llama-3.3-nemotron-super-49b-v1.5",
    endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
  },
  github: {
    model: "openai/gpt-4.1",
    endpoint: "https://models.github.ai/inference/chat/completions",
  },
};

const userProfile = {
  name: "Guest User",
  email: "",
  dob: "",
  bio: "",
};

function loadApiSettings() {
  try {
    return JSON.parse(localStorage.getItem(API_SETTINGS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveApiSettings(settings) {
  try {
    localStorage.setItem(API_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Some browsers restrict storage for file:// pages.
  }
}

function scrollToLatest() {
  window.requestAnimationFrame(() => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  });
}

function extractSources(text) {
  const markdownLinks = [...text.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)].map((match) => ({
    title: match[1],
    url: match[2].replace(/[.,;:!?]+$/, ""),
  }));
  const rawLinks = [...text.matchAll(/https?:\/\/[^\s)]+/g)].map((match) => ({
    url: match[0].replace(/[.,;:!?]+$/, ""),
  })).map((source) => {
    try {
      return {
        title: new URL(source.url).hostname.replace(/^www\./, ""),
        url: source.url,
      };
    } catch {
      return null;
    }
  }).filter(Boolean);
  const seen = new Set();

  return markdownLinks.concat(rawLinks).filter((source) => {
    if (seen.has(source.url)) {
      return false;
    }

    seen.add(source.url);
    return true;
  });
}

function linkifyText(text) {
  const fragment = document.createDocumentFragment();
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s)]+)/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text))) {
    fragment.append(document.createTextNode(text.slice(lastIndex, match.index)));

    const link = document.createElement("a");
    link.href = match[2] || match[3];
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = match[1] || link.href;
    fragment.append(link);

    lastIndex = pattern.lastIndex;
  }

  fragment.append(document.createTextNode(text.slice(lastIndex)));
  return fragment;
}

function renderSources(bubble, text) {
  const sources = extractSources(text);

  if (!sources.length) {
    return;
  }

  const sourcePanel = document.createElement("div");
  sourcePanel.className = "sources-panel";

  const heading = document.createElement("p");
  heading.className = "sources-title";
  heading.textContent = "Sources";
  sourcePanel.append(heading);

  const sourceList = document.createElement("div");
  sourceList.className = "source-list";

  sources.slice(0, 5).forEach((source, index) => {
    const sourceLink = document.createElement("a");
    sourceLink.href = source.url;
    sourceLink.target = "_blank";
    sourceLink.rel = "noreferrer";
    sourceLink.className = "source-card";

    const number = document.createElement("span");
    number.textContent = String(index + 1);

    const title = document.createElement("strong");
    title.textContent = source.title || new URL(source.url).hostname;

    const domain = document.createElement("small");
    domain.textContent = new URL(source.url).hostname.replace(/^www\./, "");

    sourceLink.append(number, title, domain);
    sourceList.append(sourceLink);
  });

  sourcePanel.append(sourceList);
  bubble.append(sourcePanel);
}

function createCopyButton(text) {
  const button = document.createElement("button");
  button.className = "copy-button";
  button.type = "button";
  button.setAttribute("aria-label", "Copy");
  button.textContent = "Copy";

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.classList.add("copied");
      button.textContent = "Copied";
      button.setAttribute("aria-label", "Copied");
      window.setTimeout(() => {
        button.classList.remove("copied");
        button.textContent = "Copy";
        button.setAttribute("aria-label", "Copy");
      }, 900);
    } catch {
      button.classList.add("copy-failed");
      button.textContent = "Failed";
      window.setTimeout(() => {
        button.classList.remove("copy-failed");
        button.textContent = "Copy";
      }, 900);
    }
  });

  return button;
}

function appendProseBox(parent, text) {
  const trimmed = text.trim();

  if (!trimmed) {
    return;
  }

  const box = document.createElement("div");
  box.className = "answer-box prose-box";

  const toolbar = document.createElement("div");
  toolbar.className = "answer-toolbar";
  toolbar.append(createCopyButton(trimmed));

  const content = document.createElement("div");
  content.className = "answer-content";
  content.append(linkifyText(trimmed));

  box.append(toolbar, content);
  parent.append(box);
}

function appendCodeBox(parent, code, language) {
  const box = document.createElement("div");
  box.className = "answer-box code-box";

  const toolbar = document.createElement("div");
  toolbar.className = "answer-toolbar";

  const label = document.createElement("span");
  label.textContent = language || "code";

  toolbar.append(label, createCopyButton(code.trim()));

  const pre = document.createElement("pre");
  const codeElement = document.createElement("code");
  codeElement.textContent = code.trim();
  pre.append(codeElement);

  box.append(toolbar, pre);
  parent.append(box);
}

function renderReplyContent(body, text) {
  const pattern = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  body.textContent = "";

  while ((match = pattern.exec(text))) {
    appendProseBox(body, text.slice(lastIndex, match.index));
    appendCodeBox(body, match[2], match[1]);
    lastIndex = pattern.lastIndex;
  }

  appendProseBox(body, text.slice(lastIndex));
}

function openModal(modal) {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
  if (!modal) {
    return;
  }

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function closeAllModals() {
  closeModal(authModal);
  closeModal(settingsModal);
}

function updateAccount() {
  const name = userProfile.name || "Guest User";
  accountName.textContent = name;
  accountEmail.textContent = userProfile.email || "Not signed in";
  profileInitial.textContent = name.trim().charAt(0).toUpperCase() || "U";
}

function enterChatMode() {
  document.body.classList.add("chat-started");
}

async function typeReplyInto(message, text) {
  const body = message.querySelector(".message-text");
  const characters = Array.from(text);
  body.textContent = "";

  for (let index = 0; index < characters.length; index += 1) {
    body.textContent += characters[index];

    if (index % 8 === 0) {
      scrollToLatest();
      await new Promise((resolve) => window.setTimeout(resolve, 6));
    }
  }

  body.textContent = "";
  renderReplyContent(body, text);
  renderSources(message.querySelector(".bubble"), text);
  scrollToLatest();
}

function addMessage(role, text, options = {}) {
  const message = document.createElement("article");
  message.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "You" : "AI";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  const name = document.createElement("p");
  name.className = "message-name";
  name.textContent = role === "user" ? "You" : "Nova Chat AI";

  const body = document.createElement("p");
  body.className = "message-text";
  body.textContent = text;

  bubble.append(name, body);
  message.append(avatar, bubble);
  chatWindow.append(message);
  scrollToLatest();

  if (options.sources) {
    renderSources(bubble, text);
  }

  return message;
}

async function getAiReply(userText) {
  if (window.location.protocol === "file:") {
    try {
      return await getDirectAiReply(userText);
    } catch {
      return getDirectFallbackReply(userText);
    }
  }

  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tone: toneSelect.value,
      messages: chatHistory,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "The AI request failed.");
  }

  return data.reply;
}

async function getDirectAiReply(userText) {
  const settings = loadApiSettings();
  const provider = settings.provider || "groq";
  const providerDefaults = directApiDefaults[provider] || directApiDefaults.groq;
  const apiKey = settings.apiKey || "";

  if (!apiKey) {
    return getDirectFallbackReply(userText);
  }

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  if (provider === "github") {
    headers.Accept = "application/vnd.github+json";
    headers["X-GitHub-Api-Version"] = "2026-03-10";
  }

  const response = await fetch(providerDefaults.endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: settings.model || providerDefaults.model,
      temperature: 0.7,
      max_tokens: 1200,
      messages: [
        {
          role: "system",
          content: `You are Nova X, a clear and helpful AI assistant. Use a ${toneSelect.value.toLowerCase()} tone. Answer conversationally, clearly, and neatly.`,
        },
        ...chatHistory
          .filter((message) => message && typeof message.content === "string")
          .slice(-16)
          .map((message) => ({
            role: message.role === "assistant" ? "assistant" : "user",
            content: message.content.slice(0, 8000),
          })),
      ],
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || `${provider} API request failed.`);
  }

  return data.choices?.[0]?.message?.content || "I could not read the AI response.";
}

function getDirectFallbackReply(userText) {
  const tone = toneSelect.value.toLowerCase();
  const topic = userText.length > 180 ? `${userText.slice(0, 180)}...` : userText;

  return [
    `Direct index.html mode is open and working.`,
    `I cannot use api.env from a double-clicked HTML file, so this is a local ${tone} reply for now.`,
    `You said: "${topic}"`,
    `For real AI replies with your api.env key, start the local server. The rest of the interface will still work directly from index.html.`,
  ].join("\n\n");
}

function updateRuntimeStatus() {
  if (!navStatus) {
    return;
  }

  navStatus.lastChild.textContent =
    window.location.protocol === "file:" ? "Direct index mode" : "Groq connected locally";
}

function resetChat() {
  chatWindow.innerHTML = "";
  chatHistory.length = 0;
  document.body.classList.remove("chat-started");
  messageInput.focus();
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();

  if (!text) {
    messageInput.focus();
    return;
  }

  enterChatMode();
  addMessage("user", text);
  chatHistory.push({ role: "user", content: text });
  messageInput.value = "";
  const thinkingMessage = addMessage("assistant", "Thinking...");

  try {
    const reply = await getAiReply(text);
    await typeReplyInto(thinkingMessage, reply);
    chatHistory.push({ role: "assistant", content: reply });
  } catch (error) {
    thinkingMessage.querySelector(".bubble p:last-child").textContent =
      error.message;
    scrollToLatest();
  }
});

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

newChatButton.addEventListener("click", resetChat);
clearChatButton.addEventListener("click", resetChat);

authButton.addEventListener("click", () => {
  openModal(authModal);
});

settingsButton.addEventListener("click", () => {
  const settings = loadApiSettings();
  displayNameInput.value = userProfile.name === "Guest User" ? "" : userProfile.name;
  dobInput.value = userProfile.dob;
  settingsEmailInput.value = userProfile.email;
  bioInput.value = userProfile.bio;
  apiProviderInput.value = settings.provider || "groq";
  apiModelInput.value = settings.model || directApiDefaults[apiProviderInput.value].model;
  apiKeyInput.value = settings.apiKey || "";
  openModal(settingsModal);
});

accountButton.addEventListener("click", (event) => {
  if (event.target !== profileInput && event.target.closest(".profile-photo")) {
    return;
  }

  settingsButton.click();
});

accountButton.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    settingsButton.click();
  }
});

closeModalButtons.forEach((button) => {
  button.addEventListener("click", () => {
    closeModal(button.closest(".modal-backdrop"));
  });
});

[authModal, settingsModal].forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal(modal);
    }
  });
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  userProfile.email = authEmail.value.trim();
  userProfile.name = userProfile.email.split("@")[0] || "Nova User";
  settingsEmailInput.value = userProfile.email;
  updateAccount();
  closeModal(authModal);
});

googleButton.addEventListener("click", () => {
  authEmail.value = "google.user@example.com";
  authPassword.focus();
});

guestButton.addEventListener("click", () => {
  userProfile.name = "Guest User";
  userProfile.email = "";
  updateAccount();
  closeModal(authModal);
  messageInput.focus();
});

settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  userProfile.name = displayNameInput.value.trim() || "Guest User";
  userProfile.dob = dobInput.value;
  userProfile.email = settingsEmailInput.value.trim();
  userProfile.bio = bioInput.value.trim();
  saveApiSettings({
    provider: apiProviderInput.value,
    model: apiModelInput.value.trim() || directApiDefaults[apiProviderInput.value].model,
    apiKey: apiKeyInput.value.trim(),
  });
  updateAccount();
  closeModal(settingsModal);
});

apiProviderInput.addEventListener("change", () => {
  apiModelInput.value = directApiDefaults[apiProviderInput.value].model;
});

profileInput.addEventListener("change", () => {
  const file = profileInput.files[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    profilePreview.src = reader.result;
    profilePreview.classList.add("visible");
    profileInitial.classList.add("hidden");
  });
  reader.readAsDataURL(file);
});

function closeSidebar() {
  document.body.classList.remove("nav-open");
  menuButton.setAttribute("aria-label", "Open navigation");
}

menuButton.addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("nav-open");
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

sidebarBackdrop.addEventListener("click", closeSidebar);

themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light-mode");
  themeText.textContent = isLight ? "Light" : "Dark";
});

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    navItems.forEach((navItem) => navItem.classList.remove("active"));
    item.classList.add("active");
    closeSidebar();
  });
});

quickCards.forEach((card) => {
  card.addEventListener("click", () => {
    messageInput.value = card.dataset.prompt;
    messageInput.focus();
  });
});

updateAccount();
updateRuntimeStatus();
