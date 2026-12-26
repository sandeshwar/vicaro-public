# Vicaro

**A self-hosted browser assistant for Chrome.** Vicaro lives in the side panel, reads
the tabs you already have open, clicks and types when you ask it to, and offers
five autonomy modes that control when it must ask first. Models run on your machine,
your LAN, or an endpoint you choose.

[Website](https://vicaro.tech) · [Add to Chrome](https://chromewebstore.google.com/detail/vicaro-beta/inemnoeadlodgmheeijooeknmladelok?utm_source=github&utm_medium=readme) · [Support](https://vicaro.tech/support.html) · [Privacy](https://vicaro.tech/privacy.html)

![Vicaro side panel](assets/shots/01-ask-any-tab.png)

> **Best practices.** Start new workflows in **Read only** or **Ask first**, review
> the exact action on approval cards before allowing writes, and keep **Ask first**
> enabled on billing or account settings pages.

## What it does

- **Works in the browser you already use.** It sees open tabs, page content and the
  interactive elements on the current page, with the logins already in Chrome.
- **Acts, then checks.** It clicks, types, scrolls and navigates, then verifies the page
  before answering.
- **Approval modes control damage.** In Ask first and Light touch, purchases,
  deletes, sends and uploads stop for approval. Routine actions runs everyday page
  actions by itself and still asks for these. Extended also runs commands and uploads.
- **Uses your model.** Point Vicaro Hub at Ollama, LM Studio, mlx, vLLM, or any
  OpenAI-compatible endpoint. There is no default provider and no fallback.
- **Keeps data local.** No analytics, telemetry, or sale of data. Chat, tasks and
  memories are stored locally by Vicaro Hub.
- **Sign in once, auto-connect.** Sign in with Google or a passwordless email magic
  link (via Firebase Authentication) so your browsers, local web workspace, and
  devices connect automatically without pairing codes. No chats or pages are sent
  to Google or Firebase.
- **Automatic updates.** From 1.5.0 onward (1.5.1+ on Windows), Vicaro Hub
  checks GitHub Releases automatically, verifies SHA-256 checksums, and updates itself
  in place — with a menu bar / system tray toggle to pause or resume auto-updates anytime.

Vicaro is panel-first. Vicaro Hub 1.5+ also ships `vicaro-mcp`, an MCP server that
exposes Vicaro's browser tools to other apps: open the web console, go to
**Apps & Tools**, and under **AI apps that use Vicaro** connect Antigravity, Claude Code,
Claude Desktop, Cursor, Codex CLI, Grok Build, VS Code, Devin, or opencode. Vicaro Hub
can also consume external stdio and Streamable HTTP MCP servers you configure.

## Requirements

| | |
|---|---|
| OS | macOS 13.5+ (Apple Silicon or Intel) or Windows 10/11 (`x86_64` or `arm64`); Linux tarballs coming soon |
| Browser | Chrome 116 or newer |
| Hardware | Apple Silicon, Intel, or `x86_64` / `arm64` |
| Model | A local OpenAI-compatible server, or a hosted endpoint with an API key |

The extension is live on the Chrome Web Store.

## Get started

### 1. Add the extension

Install **[Vicaro](https://chromewebstore.google.com/detail/vicaro-beta/inemnoeadlodgmheeijooeknmladelok?utm_source=github&utm_medium=readme)**
from the Chrome Web Store. Its setup tab opens automatically and shows the Terminal
command below (and prompts you to run it if an older pre-1.5.0 version is detected).

The store can trail the latest release while a new version is in review. For the
newest extension, download
[`Vicaro-extension.zip`](https://github.com/sandeshwar/vicaro-public/releases/latest/download/Vicaro-extension.zip)
from the [latest GitHub release](https://github.com/sandeshwar/vicaro-public/releases/latest),
unzip it, open `chrome://extensions`, turn on Developer mode and click
**Load unpacked**, then sign in in the new extension. Unpacked builds do not update
themselves, so download the zip again for each release; use either the store version
or the zip, not both.

### 2. Install Vicaro Hub

**macOS** — open Terminal and run:

```sh
curl -fsSL https://vicaro.tech/install.sh | sh
```

**Windows** — download and run [`Vicaro-Setup-x86_64.exe`](https://github.com/sandeshwar/vicaro-public/releases/latest/download/Vicaro-Setup-x86_64.exe) (or [`Vicaro-Setup-arm64.exe`](https://github.com/sandeshwar/vicaro-public/releases/latest/download/Vicaro-Setup-arm64.exe) on ARM64), or open PowerShell (`Win+X` → Terminal / Windows PowerShell) and run:

```powershell
irm https://vicaro.tech/install.ps1 | iex
```

*(Linux packaging is in progress — `install.sh` already supports Linux, and Linux release tarballs are coming soon.)*

The installer downloads the matching architecture archive, verifies its SHA-256 checksum,
installs Vicaro Hub (`~/Applications/Vicaro Helper.app` on disk on macOS, `%LOCALAPPDATA%\Vicaro\app`
on Windows), registers login startup, and starts Vicaro Hub on `ws://127.0.0.1:8792/chrome`.
It asks for no password, `sudo`, or Administrator privileges, and does not modify the extension.

On macOS, the supported path uses no disk image: while Vicaro Hub is ad-hoc signed and
not notarized, a browser download would trigger macOS Gatekeeper, whereas `curl` does
not set the quarantine flag. The setup tab watches for Vicaro Hub and prompts you to
sign in as soon as it starts.

### 3. Sign in to connect

Sign in with Google or an email magic link in the setup tab (or choose **Sign in to
Vicaro…** in the Vicaro Hub menu bar / system tray). If you sign in from Chrome first, click
**Allow** on the one-time confirmation dialog on your computer. Any additional browser or
device signed into the same account connects automatically with no pairing code.

### 4. Pick a model

Open **Settings, Model** and enter the base URL and model id for your endpoint. Use
**Fetch models** to check the connection. For Ollama the common base is
`http://127.0.0.1:11434`. A model on another machine on your LAN works too, for
example `http://192.168.1.40:11434/v1`; start Ollama there with
`OLLAMA_HOST=0.0.0.0:11434`. Plain HTTP is allowed for loopback and private
addresses, while public hosts must use HTTPS.

Local models can take a while to prefill a large prompt or a screenshot-heavy
context before they stream anything. Vicaro Hub gives local endpoints up to five
minutes of silence before it reports a timeout. If a turn times out, wait for the
model server to go idle and press Retry; the prompt is usually cached by then.

### 5. Ask

Try a read-only request first: "summarize this page" or "what changed in my other
tabs?". Then move to actions when you are comfortable with the approval mode.

Long tasks do not have a fixed message or step limit. When the turn approaches
the model window, Vicaro folds older work into a written handoff that preserves
the goal, constraints, current page state, evidence and open steps. Recent
messages stay exact, the full transcript remains in the encrypted local store,
and the compacted checkpoint survives a Vicaro Hub restart.

## What gets installed

**macOS:**

| Path | What |
|---|---|
| `~/Applications/Vicaro Helper.app` | Menu bar app (shown as Vicaro Hub), Rust, ad-hoc signed |
| `~/Library/Application Support/Vicaro/helper` | Local data, history and encrypted stores |
| `~/Library/LaunchAgents/com.vicaro.helper.app.plist` | Login agent |
| `~/Library/Logs/Vicaro/helper.log` | Vicaro Hub log |

**Windows:**

| Path | What |
|---|---|
| `%LOCALAPPDATA%\Vicaro\app` | Vicaro Hub binaries (`vicaro-helper.exe`, `vicaro-mcp.exe`, `vicaro-tray.exe`) and CLI |
| `%LOCALAPPDATA%\Vicaro\bin\vicaro-helper.cmd` | CLI shim (added to user `PATH`) |
| `%LOCALAPPDATA%\Vicaro\helper` | Local data, history and encrypted stores |
| `HKCU\Software\Microsoft\Windows\CurrentVersion\Run\VicaroHelper` | Login startup entry |
| `HKCU\Software\Classes\vicaro` | `vicaro://` deep-link handler |
| `%LOCALAPPDATA%\Vicaro\Logs\helper.log` | Vicaro Hub log |

*(Linux paths — `~/.local/share/vicaro/app`, `~/.local/bin/vicaro-helper`, `~/.local/share/vicaro/helper`, `~/.config/systemd/user/vicaro-helper.service`, `~/.local/state/vicaro/helper.log` — will apply once Linux release tarballs are published.)*

The macOS installer removes the retired TypeScript `Vicaro Orchestrator.app` and its login
agent when it upgrades an older install.

### Uninstall

On macOS, use **Uninstall Vicaro Hub** in the menu bar. On Windows, use
**Uninstall Vicaro Hub…** from the system tray menu, remove **Vicaro Hub** from
**Windows Settings → Installed apps**, or run `vicaro-helper uninstall` in PowerShell.
Both remove the app and its login startup entry while keeping chats, memories, settings,
model configuration and the account link in `~/Library/Application Support/Vicaro` (macOS)
or `%LOCALAPPDATA%\Vicaro\helper` (Windows). Reinstalling finds them intact. Remove the
extension separately from `chrome://extensions` if you want it gone too.

Manual CLI equivalents:

```sh
# macOS
launchctl bootout "gui/$(id -u)/com.vicaro.helper.app" 2>/dev/null
rm -rf "$HOME/Applications/Vicaro Helper.app" "$HOME/Library/LaunchAgents/com.vicaro.helper.app.plist"
```

```powershell
# Windows
vicaro-helper uninstall
```

## Best practices and privacy

Read the [best practices](https://vicaro.tech/support.html#safety) and the
[privacy policy](https://vicaro.tech/privacy.html) for recommended defaults.

- Page access is granted per site.
- Approval is mode-dependent: Ask first and Light touch stop for writes. Routine actions
  and Extended run more by themselves; buttons that pay, send, publish or delete still ask
  unless you turn that off in Extended.
- Deep control is attached only while a task needs it.
- Page content goes only to the model endpoint you configure, and to services and tools
  that you connect yourself.

## Troubleshooting

| Symptom | Try |
|---|---|
| Panel cannot reach Vicaro Hub | Check the menu bar / system tray icon, confirm `ws://127.0.0.1:8792/chrome`, press **Save & reconnect**. |
| Email magic link opened in another browser | Confirm your email if prompted — Vicaro Hub completes sign-in locally and Chrome connects automatically. |
| Console: `WebSocket ... HTTP Authentication failed` | Vicaro Hub is refusing an unauthenticated browser. Sign in from the side panel or setup tab; the message stops once connected. |
| Model errors | Check the base URL, `/v1` suffix and API key in **Settings, Model**. |
| Page access is missing | Grant the site when prompted, or check **Settings, Access**. |
| "Apple could not verify Vicaro Hub" (macOS) | You used an older disk image. Delete it and run the install command above. |
| "Vicaro Hub is damaged" (macOS) | Re-run the install command. Your chats and settings are kept. |

More detail is in [Support](https://vicaro.tech/support.html). The Vicaro Hub
log is at `~/Library/Logs/Vicaro/helper.log` (macOS) or `%LOCALAPPDATA%\Vicaro\Logs\helper.log` (Windows).

## Report a bug or request a feature

Use [GitHub Issues](https://github.com/sandeshwar/vicaro-public/issues/new/choose).
Please include:

- OS version (macOS or Windows + architecture) and Chrome version.
- Vicaro Hub version and extension version from `chrome://extensions`.
- What you expected, what happened, and the steps to reproduce it.
- The panel message and the last relevant lines from the Vicaro Hub log (`~/Library/Logs/Vicaro/helper.log` on macOS, `%LOCALAPPDATA%\Vicaro\Logs\helper.log` on Windows).

Remove page content, tokens, API keys, account names, and anything else personal
before posting. Do not open a public issue for a security problem. Email
[hello@creativeducks.com](mailto:hello@creativeducks.com) instead. See
[SECURITY.md](SECURITY.md) for the private reporting process.

Feature requests are welcome in the same tracker. State the task you are trying to
finish, not only the control you want.

## What is in this repository

This is the public site and release repository, not the application source. Vicaro is
proprietary software and the Vicaro Hub source stays private.

| Path | What |
|---|---|
| `/` | Landing page (`index.html`) |
| `/auth/` | Hosted Google & email magic link sign-in page (`auth/index.html`) |
| `/support.html` | Support and troubleshooting |
| `/privacy.html` | Privacy policy |
| `/meta-data-deletion.html` | How to remove Facebook and Instagram data (Meta requires this address) |
| `/install.sh` | macOS & Linux installer |
| `/install.ps1` | Windows PowerShell installer |
| `/assets/shots/` | Screenshots used by the site and store listing |
| `/lang/` | Shared website wording (`en.json`) consumed by both site designs, plus `check_lang.py` coverage check |
| `/redesign/` | Living Command Center redesign prototype (real product IA + interactive trust demos), rendered from `/lang/en.json` |
| `/llms.txt` | Concise product facts and canonical links for AI crawlers |
| `/site.css`, `/site.js` | Shared page styles and small enhancements |

Builds are not stored in git. The tarballs, checksums and development extension
zip live on [GitHub Releases](https://github.com/sandeshwar/vicaro-public/releases).

## For maintainers

### Deploy the site

GitHub Pages builds this repository on every push to `main`. The custom domain is
`vicaro.tech`; `CNAME` holds the name and `install.sh` is served from
the same root.

### Preview locally

```sh
python3 -m http.server 8088
# open http://127.0.0.1:8088/
```

There is no build step. `site.js` is optional: the copy button falls back to selecting
the command, and the mobile menu is a native `<details>` element.

### Publish a release

See `browser-agent/docs/RELEASE.md` in the private repo for the full macOS, Windows
(`arm64` + `x86_64`), Linux, and Chrome Web Store release runbook. Summary:

1. In the private app repo, build:
   - **macOS:** `VICARO_RELEASE_CHANNEL=store ./deploy/rust/release.sh` →
     `Vicaro-macos-arm64.tar.gz`, `Vicaro-macos-x86_64.tar.gz`, `.sha256` files, and
     `Vicaro-extension.zip`.
   - **Windows:** `deploy/rust/release-windows.ps1` (with `VICARO_RELEASE_CHANNEL=store`
     and canonical `extension/keys/key.pem`) for `arm64` and `x86_64` →
     `Vicaro-Setup-arm64.exe`, `Vicaro-Setup-x86_64.exe`, `Vicaro-windows-arm64.zip`,
     `Vicaro-windows-x86_64.zip`, and LF-normalized `.sha256` files.
   - **Chrome Web Store:** `npm run pack:extension` (strips the dev `key`).
2. Create a GitHub Release tagged `v<version>` carrying all platform archives, `.sha256`
   checksums, Windows `.exe` installers, and `Vicaro-extension.zip`. Do not publish a macOS
   DMG while Vicaro Hub is ad-hoc signed (`install.sh` is the supported macOS path).
3. Update `install.sh` or `install.ps1` here if install paths or startup entries changed.
4. Verify:

   ```sh
   curl -fsSL https://vicaro.tech/install.sh | sh -s -- --dry-run
   ```

   ```powershell
   $env:VICARO_DRY_RUN="1"; irm https://vicaro.tech/install.ps1 | iex
   ```

### Web UI bundle rules

Vicaro Hub currently ships its UI embedded. A signed `/webui/<version>/` bundle
is a deferred design, not an implemented distribution path; do not publish one as
if Vicaro Hub can load it today.

If that design is implemented later, the intended rules are:

- **Version-pinned directories, immutable.** Never edit a published version.
- **The manifest lists every file with its SHA-256**, plus a signature over the
  manifest. Vicaro Hub verifies both and falls back to the embedded copy.
- **No remote code.** The bundle is HTML, CSS and JS served by Vicaro Hub, with the
  same loopback API and token as the embedded copy.

## License

Vicaro is proprietary software. This repository contains the public site and release
packaging, not the application source. All rights reserved. No license is granted for
the Vicaro name, logo, binaries, or application source.
