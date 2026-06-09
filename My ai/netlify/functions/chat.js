const providerDefaults = {
  github: {
    model: "openai/gpt-4.1",
    endpoint: "https://models.github.ai/inference/chat/completions",
  },
  nvidia: {
    model: "nvidia/llama-3.3-nemotron-super-49b-v1.5",
    endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
  },
  groq: {
    model: "llama-3.1-8b-instant",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
  },
};

function json(statusCode, data) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(data),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return json(405, { error: "Method not allowed." });
  }

  const apiKey =
    process.env.API_KEY ||
    process.env.GITHUB_TOKEN ||
    process.env.NVIDIA_API_KEY ||
    process.env.GROQ_API_KEY;

  if (!apiKey) {
    return json(500, {
      error: "Missing API key. Add API_KEY in Netlify Site configuration > Environment variables.",
    });
  }

  const provider = (
    process.env.AI_PROVIDER ||
    (apiKey.startsWith("github_pat_") ? "github" : apiKey.startsWith("nvapi-") ? "nvidia" : "groq")
  ).toLowerCase();
  const defaults = providerDefaults[provider] || providerDefaults.groq;
  const model =
    process.env.AI_MODEL ||
    process.env.GITHUB_MODEL ||
    process.env.NVIDIA_MODEL ||
    process.env.GROQ_MODEL ||
    defaults.model;

  try {
    const body = JSON.parse(event.body || "{}");
    const tone = String(body.tone || "Simple");
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const cleanMessages = messages
      .filter((message) => message && typeof message.content === "string")
      .slice(-16)
      .map((message) => ({
        role: message.role === "assistant" ? "assistant" : "user",
        content: message.content.slice(0, 8000),
      }));

    const headers = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    };

    if (provider === "github") {
      headers.Accept = "application/vnd.github+json";
      headers["X-GitHub-Api-Version"] = "2026-03-10";
    }

    const aiResponse = await fetch(defaults.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 1200,
        messages: [
          {
            role: "system",
            content: `You are Nova X, a clear and helpful AI assistant. Use a ${tone.toLowerCase()} tone. Answer like a polished ChatGPT-style assistant: conversational, interactive, neatly spaced, and easy to scan. Use short paragraphs and bullets when helpful. Ask a useful follow-up question when the user might want to continue. If you use or know reliable source URLs, include them as Markdown links near the relevant claims or in a short Sources section. Do not invent sources.`,
          },
          ...cleanMessages,
        ],
      }),
    });

    const data = await aiResponse.json();

    if (!aiResponse.ok) {
      return json(aiResponse.status, {
        error: data.error?.message || `${provider} API request failed.`,
      });
    }

    return json(200, {
      reply: data.choices?.[0]?.message?.content || "I could not read the AI response.",
    });
  } catch (error) {
    return json(500, { error: error.message || "Server error." });
  }
};
