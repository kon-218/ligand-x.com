// The release the site advertises is the launcher repository's GitHub "latest"
// release, never a string in the page source. The deploy workflow resolves it
// (`gh api repos/kon-218/ligand-x-launcher/releases/latest`) and passes it in:
//
//   LIGANDX_RELEASE_TAG           launcher-vX.Y.Z (a stable tag; prereleases are never "latest")
//   LIGANDX_RELEASE_PUBLISHED_AT  ISO timestamp of the release, optional
//   LIGANDX_RELEASE_URL           its GitHub release page, optional
//   LIGANDX_REQUIRE_RELEASE=1     refuse to build without a valid tag (production deploys)
//
// A local or pull-request build without these shows "Latest release" with no
// number rather than a number that may already be stale.

const TAG_PATTERN = /^launcher-(v\d+\.\d+\.\d+)$/;
const RELEASES_PAGE = "https://github.com/kon-218/ligand-x-launcher/releases";

const resolveRelease = (env = process.env) => {
  const tag = (env.LIGANDX_RELEASE_TAG || "").trim();
  const required = env.LIGANDX_REQUIRE_RELEASE === "1";

  if (!tag) {
    if (required) throw new Error("LIGANDX_RELEASE_TAG is required for a production build");
    return null;
  }

  const match = TAG_PATTERN.exec(tag);
  if (!match) {
    throw new Error(`LIGANDX_RELEASE_TAG '${tag}' is not a stable launcher tag (launcher-vX.Y.Z)`);
  }

  const publishedAt = (env.LIGANDX_RELEASE_PUBLISHED_AT || "").trim();
  if (publishedAt && Number.isNaN(Date.parse(publishedAt))) {
    throw new Error(`LIGANDX_RELEASE_PUBLISHED_AT '${publishedAt}' is not a date`);
  }

  const url = (env.LIGANDX_RELEASE_URL || "").trim() || `${RELEASES_PAGE}/tag/${tag}`;
  if (!url.startsWith(`${RELEASES_PAGE}/`)) {
    throw new Error(`LIGANDX_RELEASE_URL '${url}' is not a ligand-x-launcher release page`);
  }

  return { version: match[1], tag, publishedAt: publishedAt || null, url };
};

// Inline, so every page knows the release before React renders: no extra
// request and nothing for a CDN to serve stale separately from the HTML.
// `<` is escaped so the JSON can never close the script element.
const releaseScript = (release) =>
  `<script>window.LIGANDX_RELEASE = ${JSON.stringify(release).replace(/</g, "\\u003c")};</script>`;

module.exports = { resolveRelease, releaseScript, TAG_PATTERN };
