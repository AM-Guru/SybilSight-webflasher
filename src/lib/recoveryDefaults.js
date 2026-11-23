export const DEFAULT_TEMPLE_FLASH_ROUTE = "both";
export const DEFAULT_TEMPLE_FLASH_MODE = "complete";

function versionParts(version) {
  return String(version ?? "")
    .split(".")
    .map((part) => Number.parseInt(part, 10))
    .map((part) => (Number.isFinite(part) ? part : -1));
}

function compareVersionsDescending(left, right) {
  const leftParts = versionParts(left);
  const rightParts = versionParts(right);
  const length = Math.max(leftParts.length, rightParts.length);
  for (let index = 0; index < length; index += 1) {
    const difference = (rightParts[index] ?? -1) - (leftParts[index] ?? -1);
    if (difference) return difference;
  }
  return 0;
}

export function findLatestOfficialStockRelease(releases) {
  return [...(Array.isArray(releases) ? releases : [])]
    .filter(
      (release) =>
        release?.channel === "official" &&
        release?.caseRecoveryEligible !== false,
    )
    .sort((left, right) =>
      compareVersionsDescending(left?.version, right?.version),
    )[0] ?? null;
}

// SybilSight 230.x builds all keep the stock 2.3.0.24 version, so equal versions are
// ordered by the CFW marker revision ("SybilSight/230.84" beats "SybilSight/230.26");
// a release without a marker sorts after any with one.
function markerRevisionParts(release) {
  const marker = release?.requiredCfwMarker ?? release?.capabilityMarker ?? "";
  const match = /\/(\d+)\.(\d+)$/.exec(String(marker));
  return match ? [Number(match[1]), Number(match[2])] : [];
}

function compareMarkersDescending(left, right) {
  const leftParts = markerRevisionParts(left);
  const rightParts = markerRevisionParts(right);
  const length = Math.max(leftParts.length, rightParts.length);
  for (let index = 0; index < length; index += 1) {
    const difference = (rightParts[index] ?? -1) - (leftParts[index] ?? -1);
    if (difference) return difference;
  }
  return 0;
}

export function findLatestReviewedCustomRelease(releases) {
  return [...(Array.isArray(releases) ? releases : [])]
    .filter(
      (release) =>
        release?.channel === "custom" &&
        release?.trust === "reviewed-custom" &&
        release?.caseRecoveryEligible === false,
    )
    .sort((left, right) =>
      compareVersionsDescending(left?.version, right?.version) ||
      compareMarkersDescending(left, right),
    )[0] ?? null;
}

// The newest reviewed SybilSight CFW is the recommended firmware for every G2 owner and
// the default selection. Stock is the default only when the catalog carries no reviewed CFW.
export function findDefaultFirmwareRelease(releases) {
  return (
    findLatestReviewedCustomRelease(releases) ??
    findLatestOfficialStockRelease(releases)
  );
}

// Exactly two G2 releases are supported: the newest reviewed CFW and the official stock
// release it was built on (its `baseVersion`). Without a reviewed CFW, the newest stock
// release is the supported one. Every other catalog row is unsupported.
export function supportedFirmwareReleaseIds(releases) {
  const list = Array.isArray(releases) ? releases : [];
  const cfw = findLatestReviewedCustomRelease(list);
  if (!cfw) {
    const stock = findLatestOfficialStockRelease(list);
    return new Set(stock ? [stock.id] : []);
  }
  const ids = new Set([cfw.id]);
  const stockBase = list.find(
    (release) =>
      release?.channel === "official" &&
      cfw.baseVersion &&
      release?.version === cfw.baseVersion,
  );
  if (stockBase) ids.add(stockBase.id);
  return ids;
}

// SybilSight CFW builds keep the stock version string, so they are named by their CFW
// revision ("SybilSight/230.87" -> "230.87"). Stock rows use their version.
export function firmwareReleaseVersionNumber(release) {
  if (!release) return "";
  if (release.channel === "custom") {
    const parts = markerRevisionParts(release);
    if (parts.length) return parts.join(".");
  }
  return String(release.version ?? "unknown version");
}

export function firmwareReleaseSupportLabel(release, releases) {
  if (!release) return "";
  const supported = supportedFirmwareReleaseIds(releases).has(release.id);
  return `${firmwareReleaseVersionNumber(release)} (${supported ? "Supported" : "Unsupported"})`;
}

// Recommended CFW first, then its supported stock base, then every other row in catalog
// order.
export function orderFirmwareReleases(releases) {
  const list = Array.isArray(releases) ? [...releases] : [];
  const recommended = findDefaultFirmwareRelease(list);
  const supported = supportedFirmwareReleaseIds(list);
  const rank = (release) =>
    release === recommended ? 0 : supported.has(release?.id) ? 1 : 2;
  return list
    .map((release, index) => ({ release, index }))
    .sort((left, right) => rank(left.release) - rank(right.release) || left.index - right.index)
    .map(({ release }) => release);
}

// The R1 ring release that matches the recommended CFW is the official ring release from the
// same stock line as the CFW base (major.minor.patch, e.g. CFW base 2.3.0.24 -> R1 2.3.0.x;
// the newest such build if several exist). It is the only supported R1 release.
function releaseLine(version) {
  return String(version ?? "").split(".").slice(0, 3).join(".");
}

export function supportedRingReleaseIds(releases, ringReleases) {
  const cfw = findLatestReviewedCustomRelease(releases);
  const base = cfw?.baseVersion;
  if (!base) return new Set();
  const match = [...(Array.isArray(ringReleases) ? ringReleases : [])]
    .filter(
      (release) =>
        release?.channel === "official" &&
        releaseLine(release?.version) === releaseLine(base),
    )
    .sort((left, right) => compareVersionsDescending(left?.version, right?.version))[0];
  return new Set(match ? [match.id] : []);
}

export function ringReleaseSupportLabel(release, releases, ringReleases) {
  if (!release) return "";
  const supported = supportedRingReleaseIds(releases, ringReleases).has(release.id);
  return `${release.version ?? "unknown version"} (${supported ? "Supported" : "Unsupported"})`;
}

export function firmwareReleaseDisplayName(release) {
  if (!release) return "";
  if (release.channel === "custom") {
    return (
      release.displayName ??
      `SybilSight CFW (${release.version ?? "unknown version"})`
    );
  }
  return `Stock · G2 ${release.version ?? "unknown version"}`;
}

export function findLatestCaseFirmwareRelease(releases) {
  return [...(Array.isArray(releases) ? releases : [])]
    .filter(
      (release) =>
        release?.channel === "official" &&
        release?.caseRecoveryEligible !== false &&
        release?.caseVersion,
    )
    .sort(
      (left, right) =>
        compareVersionsDescending(left?.caseVersion, right?.caseVersion) ||
        compareVersionsDescending(left?.version, right?.version),
    )[0] ?? null;
}
