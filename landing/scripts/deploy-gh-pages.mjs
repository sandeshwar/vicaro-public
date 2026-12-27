import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LANDING_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(LANDING_DIR, "..");
const DIST_DIR = path.join(LANDING_DIR, "dist");
const DRY_RUN = process.argv.includes("--dry-run");
const TARGET_BRANCH = "gh-pages";

function run(cmd, args, cwd = REPO_ROOT, inherit = false) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    stdio: inherit ? "inherit" : ["ignore", "pipe", "pipe"],
  });
}

function copyIfExists(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.cpSync(src, dst, { recursive: true, force: true });
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

/** Every file that the plugin catalogue names has to be there, and it must not run out soon. */
function checkMarket(dir) {
  const envelope = JSON.parse(fs.readFileSync(path.join(dir, "catalog.json"), "utf8"));
  const { plugins, expiresAt } = JSON.parse(Buffer.from(envelope.payload, "base64").toString("utf8"));
  for (const { name, digest } of plugins) {
    const release = path.join(dir, "releases", `${digest}.json`);
    const files = fs.existsSync(release) ? JSON.parse(fs.readFileSync(release, "utf8")) : null;
    if (!files?.every(({ sha256 }) => fs.existsSync(path.join(dir, "files", sha256)))) {
      throw new Error(`Deploy check failed: files of the plugin ${name} are missing in market/`);
    }
  }
  const days = Math.floor((expiresAt - Date.now()) / 86_400_000);
  if (days < 0) throw new Error("Deploy check failed: the plugin catalogue has run out. Sign a new one.");
  if (days < 60) console.warn(`The plugin catalogue runs out in ${days} days. Sign a new one soon.`);
}

function main() {
  // 1. Verify copy checks before assembling deploy artifact
  run("python3", ["lang/check_lang.py"], REPO_ROOT, true);
  run("python3", ["lang/check_concept.py"], REPO_ROOT, true);

  if (!fs.existsSync(path.join(DIST_DIR, "index.html"))) {
    throw new Error("landing/dist/index.html missing. Run `npm run build` first.");
  }

  const remoteUrl = run("git", ["remote", "get-url", "origin"], REPO_ROOT).trim();
  const headSha = run("git", ["rev-parse", "--short", "HEAD"], REPO_ROOT).trim();
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "vicaro-gh-pages-"));
  const siteDir = path.join(tmpBase, "_site");
  fs.mkdirSync(siteDir, { recursive: true });

  try {
    // 2. Copy static root assets that remain outside landing/ (installers, auth, uninstall, CNAME)
    const rootFiles = [
      "CNAME",
      "install.sh",
      "install.ps1",
      "uninstall.html",
      "site.css",
      "site.js",
    ];
    for (const rel of rootFiles) {
      copyIfExists(path.join(REPO_ROOT, rel), path.join(siteDir, rel));
    }
    copyIfExists(path.join(REPO_ROOT, "auth"), path.join(siteDir, "auth"));
    copyIfExists(path.join(REPO_ROOT, "assets", "fonts"), path.join(siteDir, "assets", "fonts"));
    // Vicaro's plugin catalogue. Every Hub asks for it, so a deploy must never drop it.
    copyIfExists(path.join(REPO_ROOT, "market"), path.join(siteDir, "market"));

    // 3. Overlay all built SSG output from landing/dist/
    const distFiles = [
      "index.html",
      "faq.html",
      "privacy.html",
      "meta-data-deletion.html",
      "support.html",
      "404.html",
      "robots.txt",
      "sitemap.xml",
      "llms.txt",
      "llms-full.txt",
      "og.png",
      "favicon.svg",
      "favicon.ico",
      "apple-touch-icon.png",
      "icon-192.png",
      "icon-512.png",
      "site.webmanifest",
    ];
    for (const rel of distFiles) {
      copyIfExists(path.join(DIST_DIR, rel), path.join(siteDir, rel));
    }
    for (const dir of ["docs", "og", "showcase", "landing-assets", "fonts"]) {
      copyIfExists(path.join(DIST_DIR, dir), path.join(siteDir, dir));
    }

    // 4. Disable Jekyll so GitHub Pages serves raw static files cleanly
    fs.writeFileSync(path.join(siteDir, ".nojekyll"), "", "utf8");

    // 5. Verify required production files & ensure zero internal leaks
    const required = [
      "CNAME",
      ".nojekyll",
      "install.sh",
      "install.ps1",
      "auth/index.html",
      "auth/return.html",
      "uninstall.html",
      "index.html",
      "faq.html",
      "privacy.html",
      "meta-data-deletion.html",
      "support.html",
      "404.html",
      "robots.txt",
      "sitemap.xml",
      "llms.txt",
      "llms-full.txt",
      "site.webmanifest",
      "og.png",
      "og/docs.png",
      "og/faq.png",
      "og/privacy.png",
      "og/support.png",
      "showcase/chats-dark.webp",
      "showcase/settings-dark.webp",
      "docs/index.html",
      "docs/overview/index.html",
      "docs/mcp-skills/index.html",
      "docs/phone-access/index.html",
      "docs/plugins/index.html",
      "docs/backups/index.html",
      "showcase/marketplace-dark.webp",
      "market/catalog.json",
    ];
    for (const rel of required) {
      if (!fs.existsSync(path.join(siteDir, rel))) {
        throw new Error(`Deploy check failed: missing ${rel}`);
      }
    }
    checkMarket(path.join(siteDir, "market"));
    run("python3", ["landing/scripts/check_content.py", siteDir], REPO_ROOT, true);
    const cname = fs.readFileSync(path.join(siteDir, "CNAME"), "utf8").trim();
    if (cname !== "vicaro.tech") {
      throw new Error(`Deploy check failed: unexpected CNAME "${cname}"`);
    }
    for (const forbidden of ["landing", "lang", "growth", "mockups", ".devin", "README.md", "home.js", "faq.js"]) {
      if (fs.existsSync(path.join(siteDir, forbidden))) {
        throw new Error(`Deploy check failed: internal file leaked (${forbidden})`);
      }
    }

    const files = walkFiles(siteDir);
    const totalBytes = files.reduce((acc, f) => acc + fs.statSync(f).size, 0);
    const summary = `${files.length} files (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`;

    if (DRY_RUN) {
      console.log(`DRY RUN OK: assembled clean ${TARGET_BRANCH} artifact with ${summary}. Remote: ${remoteUrl}`);
      return;
    }

    // 6. Commit & push isolated artifact directly to origin/gh-pages without touching main
    const gitName = run("git", ["config", "user.name"], REPO_ROOT).trim();
    const gitEmail = run("git", ["config", "user.email"], REPO_ROOT).trim();
    run("git", ["init", "-b", TARGET_BRANCH], siteDir);
    if (gitName) run("git", ["config", "user.name", gitName], siteDir);
    if (gitEmail) run("git", ["config", "user.email", gitEmail], siteDir);
    run("git", ["add", "-A"], siteDir);
    const msg = `Deploy vicaro.tech SSG site (from ${headSha})`;
    run("git", ["commit", "-m", msg], siteDir);
    run("git", ["remote", "add", "origin", remoteUrl], siteDir);
    run("git", ["push", "--force", "origin", `${TARGET_BRANCH}:${TARGET_BRANCH}`], siteDir, true);

    console.log(`DEPLOYED: pushed ${summary} to ${remoteUrl} (${TARGET_BRANCH}).`);
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

main();
