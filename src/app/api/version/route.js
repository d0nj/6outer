import https from "https";
import pkg from "../../../../package.json" with { type: "json" };

const GITHUB_RELEASES_LATEST_URL = "https://api.github.com/repos/d0nj/9router/releases/latest";
const VERSION_CACHE_TTL_MS = 3600000; // cache GitHub release lookup for 1h

// Survive hot reload; one cache per process
const versionCache = (global.__githubVersionCache ??= { value: null, fetchedAt: 0 });

// Fetch latest version from GitHub Releases
function fetchLatestRelease() {
  return new Promise((resolve) => {
    const req = https.get(
      GITHUB_RELEASES_LATEST_URL,
      { timeout: 4000, headers: { Accept: "application/vnd.github+json", "User-Agent": "9router" } },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            if (res.statusCode !== 200) return resolve(null);
            const release = JSON.parse(data);
            const version = typeof release.tag_name === "string" ? release.tag_name.replace(/^v(?=\d)/, "") : "";
            if (!version) return resolve(null);
            resolve({ version, releaseUrl: typeof release.html_url === "string" ? release.html_url : null });
          } catch {
            resolve(null);
          }
        });
      }
    );
    req.on("error", () => resolve(null));
    req.on("timeout", () => { req.destroy(); resolve(null); });
  });
}

function compareVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] > pb[i]) return 1;
    if (pa[i] < pb[i]) return -1;
  }
  return 0;
}

async function getLatestReleaseCached() {
  if (versionCache.value && Date.now() - versionCache.fetchedAt < VERSION_CACHE_TTL_MS) {
    return versionCache.value;
  }
  const latest = await fetchLatestRelease();
  if (latest) {
    versionCache.value = latest;
    versionCache.fetchedAt = Date.now();
  }
  return latest;
}

export async function GET() {
  const latest = await getLatestReleaseCached();
  const currentVersion = pkg.version;
  const latestVersion = latest?.version || null;
  const hasUpdate = latestVersion ? compareVersions(latestVersion, currentVersion) > 0 : false;

  return Response.json({ currentVersion, latestVersion, hasUpdate, releaseUrl: latest?.releaseUrl || null });
}
