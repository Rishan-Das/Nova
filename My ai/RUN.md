# Run Nova Chat

You can open `index.html` directly for the UI. For AI replies, either run the local server below or open Settings in the app and save an API provider, model, and key for direct browser use.

1. Open PowerShell in this folder.
2. Add your API key to `api.env`.

For NVIDIA:

```text
API_KEY=your_nvidia_key_here
AI_PROVIDER=nvidia
AI_MODEL=nvidia/llama-3.3-nemotron-super-49b-v1.5
```

For GitHub Models:

```text
API_KEY=your_github_pat_here
AI_PROVIDER=github
AI_MODEL=openai/gpt-4.1
```

For Groq:

```text
API_KEY=your_groq_key_here
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant
```

3. Start the app:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-chat.ps1
```

4. Open:

```text
http://localhost:3000
```

Press `Ctrl+C` in PowerShell to stop the server.

## Deploy on Netlify

This project includes `netlify.toml` and a Netlify Function for `/api/chat`, so the site can run on Netlify without `localhost:3000`.

1. Recommended: put the whole project folder in a GitHub repo, then connect that repo to Netlify. Netlify Functions deploy through Netlify builds, so Git deploy is safer than dragging only `index.html` into Netlify Drop.
2. Leave the build command empty.
3. Set the publish directory to:

```text
.
```

4. In Netlify, open Site configuration > Environment variables and add the same values from `api.env`, for example:

```text
API_KEY=your_key_here
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant
```

5. Redeploy the site.

The browser will load `index.html`, and chat requests will go to Netlify's `/api/chat` function.
