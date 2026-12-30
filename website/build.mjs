// Builds the static site into dist/.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { defineTheme, renderMasthead } from "subzerodev-platform-ui-masthead";
import { darkTheme, ecosystem, ecosystemLabel } from "subzerodev-platform-ui-masthead/presets/subzerodev";

const address = "https://skynet-hr.subzerodev.com/";
const overview = "SkyNet HR: a self-hosted browser console for running a coding agent on the machine that holds the code. In development.";

const theme = defineTheme({ ...darkTheme.tokens, spaceInlineInset: "0" });
if (!theme.ok) throw new Error(JSON.stringify(theme.errors));

const main = (path) => `https://subzerodev.com/${path}`;
const masthead = renderMasthead({
  brand: { text: "SubZeroDev", href: main("") },
  meta: "Professional uncertainty since 2026.",
  slogan: "Well… Why not?",
  ecosystem,
  labels: { ecosystem: ecosystemLabel, localNav: "Site navigation" },
  localNav: [
    ["", "Effortless Action"], ["ecosystem/", "The Echo System"], ["in-the-wild/", "In the Wild"],
    ["contamination/", "Contamination"], ["testimonials/", "Testimonials"], ["consulting/", "Consulting"],
    ["investors/", "For Investors"], ["contact/", "Contact"],
  ].map(([path, label]) => ({ href: main(path), label })),
  theme: theme.value,
});
if (!masthead.ok) throw new Error(JSON.stringify(masthead.errors));

const css = masthead.value.css + readFileSync(new URL("site.css", import.meta.url), "utf8");
const icon = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#111113"/><text x="16" y="23" text-anchor="middle" font-family="ui-monospace, monospace" font-size="22" fill="#F3F1EC">0</text></svg>');

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const link = (href, text) => `<a class="link" href="${href}">${escape(text)}</a>`;
const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

const footer = [
  [main(""), "SubZeroDev.com"],
  ["https://blog.subzerodev.com/", "Journal"],
  ["https://portfolio.subzerodev.com/", "Portfolio"],
  ["https://github.com/The-Running-Dev?tab=repositories", "Projects"],
  [main("contact/"), "Get in Touch"],
];

const tabs = [["index.html", "Overview"], ["install.html", "Run It"], ["using.html", "Using It"]];

function page({ title, description, content, current }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#111113">
<link rel="canonical" href="${address}${current === "index.html" ? "" : current}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${address}${current === "index.html" ? "" : current}">
<meta property="og:image" content="${address}screenshots/approval.jpg">
<link rel="icon" href="${icon}">
<style>${css}</style>
</head>
<body>
<div class="page">
${masthead.value.html}
<p class="section-title">SkyNet HR</p>
<nav class="section-tabs" aria-label="Pages">${tabs.map(([file, label]) => `<a href="${file}"${current === file ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
<main class="stack">${content}</main>
<hr class="rule">
<footer class="bar"><p>Trust us… It&#x27;ll be fine. Or not.</p><nav aria-label="Footer links">${footer.map(([href, text]) => link(href, text)).join("")}</nav></footer>
</div>
</body>
</html>
`;
}

const repo = "https://github.com/The-Running-Dev/SubZeroDev.SkyNetHR";
const part = (heading, items, extra = "") => `<section class="tool stack"><h2>${heading}</h2>${list(items.map(escape))}${extra}</section>`;
// Reads a JPEG's height from its first start-of-frame marker.
const size = (file) => {
  const data = readFileSync(new URL(`screenshots/${file}`, import.meta.url));
  for (let at = 2; at < data.length; at += 2 + data.readUInt16BE(at + 2)) {
    if (data[at + 1] >= 0xc0 && data[at + 1] <= 0xc2) return data.readUInt16BE(at + 5);
  }
  throw new Error(`no frame header in ${file}`);
};
const shot = (file, alt, caption) => `<figure class="shot"><a href="screenshots/${file}"><img src="screenshots/${file}" width="2000" height="${size(file)}" loading="lazy" alt="${escape(alt)}"></a><figcaption class="note">${escape(caption)}</figcaption></figure>`;
const table = (rows) => `<table><tbody>${rows.map(([key, value]) => `<tr><th scope="row">${escape(key)}</th><td>${escape(value)}</td></tr>`).join("")}</tbody></table>`;
const code = (text) => `<pre><code>${escape(text)}</code></pre>`;
const source = `<p class="cta"><a class="button" href="${repo}">Source on GitHub</a></p>
<p class="note">In development. Self-hosted, for a small group of trusted operators.</p>`;

const overviewPage = `<h1>Your Coding Agent Now Reports to HR</h1>
<p>SkyNet HR is a browser console for a coding agent that runs on the machine holding the code. Open a page, pick a project folder, talk to the agent, and answer when it asks to change something.</p>
${source}
${shot("approval.jpg", "The console showing an agent's edit, its diff, and a shell command waiting for Allow or Deny", "A command waiting for approval. All screenshots show a made-up project and a scripted session.")}
<section class="tool stack"><h2>Ask First, Then Write It Down</h2>
<p>With Claude, the console asks before a file is written or edited and before a shell command with side effects. Reads and commands that change nothing run without asking. Every answer goes into an audit log: who, what and when.</p>
${shot("audit.jpg", "The audit log with two approved actions, their operator, tool and input", "The audit log, with filters and an incidents view.")}</section>
<section class="tool stack"><h2>Close the Tab, Lose Nothing</h2>
<p>The agent process lives on the server. Refresh mid-turn and the stream replays. A checkpoint is taken before each turn, so the folder can be rolled back.</p>
${shot("done.jpg", "A finished turn with the diff, test output and the line 'ended, completed'", "A finished turn: diff, output and result.")}</section>
<section class="tool stack"><h2>Yes, the HR Is Real</h2>
<p>A session can be opened through a requisition someone approved, work a first-run checklist, receive performance reviews, appear on payroll and be terminated.</p>
${shot("requisitions.jpg", "The requisitions panel with one request for an invoice export", "Requisitions.")}
${shot("reviews.jpg", "A published review rating the session as meeting expectations", "Performance reviews.")}
${shot("payroll.jpg", "Payroll showing token use, budget remaining and an estimated cost", "Payroll: token use, budget and an estimate against rates you set. Not a bill.")}</section>
<section class="tool stack"><h2>Four Looks</h2>
<p>Enterprise, Terminal, Memo and SaaS.</p>
${shot("terminal.jpg", "The same session in the dark Terminal theme", "Terminal.")}</section>
${part("What It Is Not", [
  "Not for untrusted users. Console access is the same as shell access as the server's user.",
  "Not a model host. It drives a CLI you have installed and signed in to, and holds no vendor credential.",
  "Not an editor. Diffs are read-only.",
  "Codex sessions run under a sandbox policy chosen at launch, with no per-action approval.",
  "A rollback does not cover paths your .gitignore excludes. It names the ignored paths that were touched.",
])}
<section class="tool stack">${source}</section>`;

const installPage = `<h1>Run It</h1>
<p>One Linux container, run directly on Linux or under Docker Desktop on Windows. Windows Server is not a target.</p>
<section class="tool stack"><h2>From Source</h2>
<p>Clone the repository, then:</p>
${code(`WORKSPACE_ROOTS_HOST_DIR=/path/to/a/repo \\
CLAUDE_CREDENTIALS_DIR=~/.claude \\
CODEX_CREDENTIALS_DIR=~/.codex \\
AUTH_SECRET=choose-a-secret \\
docker compose -f docker-compose.dev.yml up -d --build`)}
<p>The console is at http://localhost:3000. Sign in with the secret. On Windows, ${link(repo + "#one-command-setup-windows-powershell-7", "tools/Start-SkyNetHR.ps1")} does the same in one command.</p></section>
<section class="tool stack"><h2>Deploy the Published Image</h2>
<p>${link(repo + "/blob/main/docker-compose.yml", "docker-compose.yml")} pulls ghcr.io/the-running-dev/skynet-hr. It joins an existing Docker network named proxy-net and publishes no port, so put your reverse proxy in front. Its header lists every variable.</p>
${table([
  ["proxy-header", "Your reverse proxy signs people in and passes the user name in a header."],
  ["open-webui", "Open WebUI supplies the user and session."],
  ["shared-secret", "One secret, one operator."],
])}</section>
${part("Before You Start", [
  "The folders you mount for Claude and Codex hold your own sign-ins. The image contains neither.",
  "On a Linux host, the mounted folders must be writable by user 1000.",
  "The server refuses to start without an authentication mode.",
])}`;

const usingPage = `<h1>Using It</h1>
<p>Start a session with a project folder and an agent, then send a message.</p>
<section class="tool stack"><h2>In a Session</h2>${table([
  ["Allow, Deny", "Answer a permission request. A denial can carry a reason back to the agent."],
  ["Attach", "Hand the agent a file with your message."],
  ["Interrupt", "Stop the current turn."],
  ["End session", "Close it."],
  ["Verbosity", "Hide or show the agent's narration. It changes only what you see."],
])}</section>
<section class="tool stack"><h2>Panels</h2>${table([
  ["Requisitions", "Raise and approve requests that can open a session."],
  ["Audit log", "Filter approvals by session, operator and time, or show incidents only."],
  ["Checkpoints", "Restore the folder to how it was before a turn."],
  ["Checklist", "The first-run items you configure."],
  ["Payroll", "Tokens used, budget left, idle time and estimated cost."],
  ["Circles", "Signs that the agent is going round in circles."],
  ["Reviews", "Draft and publish a review, with or without a plan."],
])}</section>`;

const out = new URL("dist/", import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(new URL("screenshots/", import.meta.url), new URL("screenshots/", out), { recursive: true });
const write = (file, title, content, description = overview) => writeFileSync(new URL(file, out), page({ title, description, content, current: file }));
write("index.html", "SubZeroDev | SkyNet HR", overviewPage);
write("install.html", "SubZeroDev | Run SkyNet HR", installPage, "Run SkyNet HR in one Linux container: from source, or from the published image behind your reverse proxy.");
write("using.html", "SubZeroDev | Using SkyNet HR", usingPage, "What you can do in a SkyNet HR session and what each panel is for.");
