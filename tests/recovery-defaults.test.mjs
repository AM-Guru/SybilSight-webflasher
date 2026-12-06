import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_TEMPLE_FLASH_MODE,
  DEFAULT_TEMPLE_FLASH_ROUTE,
  findDefaultFirmwareRelease,
  findLatestCaseFirmwareRelease,
  findLatestOfficialStockRelease,
  findLatestReviewedCustomRelease,
  firmwareReleaseDisplayName,
  firmwareReleaseSupportLabel,
  orderFirmwareReleases,
  ringReleaseSupportLabel,
  supportedFirmwareReleaseIds,
  supportedRingReleaseIds,
} from "../src/lib/recoveryDefaults.js";

test("defaults recovery to a complete bilateral temple restore", () => {
  assert.equal(DEFAULT_TEMPLE_FLASH_ROUTE, "both");
  assert.equal(DEFAULT_TEMPLE_FLASH_MODE, "complete");
});

test("selects the newest official Stock release independent of catalog order", () => {
  const releases = [
    {
      id: "cfw",
      channel: "custom",
      version: "2.2.6.11",
      caseRecoveryEligible: false,
    },
    {
      id: "stock-old",
      channel: "official",
      version: "2.2.4.34",
      caseRecoveryEligible: true,
    },
    {
      id: "stock-new",
      channel: "official",
      version: "2.2.6.10",
      caseRecoveryEligible: true,
    },
  ];
  assert.equal(findLatestOfficialStockRelease(releases)?.id, "stock-new");
});

test("defaults the firmware selector to the newest reviewed SybilSight CFW", () => {
  const releases = [
    {
      id: "stock",
      channel: "official",
      trust: "official-pinned",
      version: "2.2.6.10",
      caseRecoveryEligible: true,
    },
    {
      id: "cfw-old",
      channel: "custom",
      trust: "reviewed-custom",
      version: "2.2.6.10",
      caseRecoveryEligible: false,
    },
    {
      id: "cfw-current",
      channel: "custom",
      trust: "reviewed-custom",
      version: "2.2.6.11",
      displayName: "SybilSight CFW (2.2.6.11)",
      caseRecoveryEligible: false,
    },
  ];
  assert.equal(findLatestReviewedCustomRelease(releases)?.id, "cfw-current");
  assert.equal(findDefaultFirmwareRelease(releases)?.id, "cfw-current");
  // Stock stays the default only when no reviewed CFW is published.
  assert.equal(
    findDefaultFirmwareRelease(releases.filter((release) => release.channel === "official"))?.id,
    "stock",
  );
  assert.equal(
    firmwareReleaseDisplayName(releases[0]),
    "Stock · G2 2.2.6.10",
  );
});

test("only the latest CFW and its stock base are Supported, and they lead the list", async () => {
  const { readFile } = await import("node:fs/promises");
  const catalog = JSON.parse(
    await readFile(
      new URL("../public/firmware-updates/source-files/index.json", import.meta.url),
      "utf8",
    ),
  ).releases;
  const olderCfw = {
    ...catalog.find((release) => release.channel === "custom"),
    id: "g2-custom-older",
    requiredCfwMarker: "SybilSight/230.84",
  };
  const releases = [...catalog].reverse().concat(olderCfw);
  assert.deepEqual(
    [...supportedFirmwareReleaseIds(releases)].sort(),
    ["g2-custom-2.3.0.24-230.87", "g2-official-2.3.0.24"],
  );
  const ordered = orderFirmwareReleases(releases);
  assert.deepEqual(
    ordered.slice(0, 2).map((release) => firmwareReleaseSupportLabel(release, releases)),
    ["230.87 (Supported)", "2.3.0.24 (Supported)"],
  );
  assert.equal(ordered.length, releases.length);
  for (const release of ordered.slice(2)) {
    assert.match(firmwareReleaseSupportLabel(release, releases), / \(Unsupported\)$/);
  }
  assert.equal(firmwareReleaseSupportLabel(olderCfw, releases), "230.84 (Unsupported)");
  assert.equal(
    firmwareReleaseSupportLabel(catalog.find((release) => release.id === "g2-official-2.4.0.24"), releases),
    "2.4.0.24 (Unsupported)",
  );
  assert.equal(
    firmwareReleaseSupportLabel(catalog.find((release) => release.id === "g2-official-2.5.0.14"), releases),
    "2.5.0.14 (Unsupported)",
  );
  // The catalog lists versions newest first; the chooser orders supported releases first.
  assert.equal(catalog[0].id, "g2-official-2.5.0.14");
});

test("selects the newest Case firmware before using glasses version as a tie-breaker", () => {
  const releases = [
    {
      id: "newer-glasses-older-case",
      channel: "official",
      version: "2.3.0.0",
      caseVersion: "1.2.56",
      caseRecoveryEligible: true,
    },
    {
      id: "older-glasses-newer-case",
      channel: "official",
      version: "2.2.6.10",
      caseVersion: "1.2.57",
      caseRecoveryEligible: true,
    },
    {
      id: "custom",
      channel: "custom",
      version: "9.9.9.9",
      caseVersion: "9.9.9",
      caseRecoveryEligible: false,
    },
  ];
  assert.equal(
    findLatestCaseFirmwareRelease(releases)?.id,
    "older-glasses-newer-case",
  );
});

test("an experimental custom build sharing the stock version is never the reviewed default", async () => {
  const { readFile } = await import("node:fs/promises");
  const catalog = JSON.parse(
    await readFile(
      new URL("../public/firmware-updates/source-files/index.json", import.meta.url),
      "utf8",
    ),
  ).releases;
  const experimental = {
    ...catalog.find((release) => release.channel === "custom"),
    id: "local-experimental", requiredCfwMarker: "SybilSight/230.999", trust: "experimental-local",
  };
  for (const releases of [[...catalog, experimental], [experimental, ...catalog].reverse()]) {
    assert.equal(findLatestReviewedCustomRelease(releases)?.id, "g2-custom-2.3.0.24-230.87");
    assert.equal(findDefaultFirmwareRelease(releases)?.id, "g2-custom-2.3.0.24-230.87");
  }
});

test("only the R1 release matching the CFW's stock base is Supported", async () => {
  const { readFile } = await import("node:fs/promises");
  const index = JSON.parse(
    await readFile(
      new URL("../public/firmware-updates/source-files/index.json", import.meta.url),
      "utf8",
    ),
  );
  const { releases, ringReleases } = index;
  assert.deepEqual([...supportedRingReleaseIds(releases, ringReleases)], ["r1-official-2.3.0.0005"]);
  const labels = ringReleases.map((release) => ringReleaseSupportLabel(release, releases, ringReleases));
  assert.deepEqual(labels.filter((label) => label.endsWith("(Supported)")), ["2.3.0.0005 (Supported)"]);
  assert.equal(labels.filter((label) => label.endsWith("(Unsupported)")).length, ringReleases.length - 1);
  assert.ok(labels.includes("2.3.2.0007 (Unsupported)"));
  // Without a reviewed CFW there is no matching ring release.
  assert.equal(
    supportedRingReleaseIds(releases.filter((release) => release.channel === "official"), ringReleases).size,
    0,
  );
});
