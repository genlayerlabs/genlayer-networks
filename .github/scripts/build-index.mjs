#!/usr/bin/env node
// Builds index.json: one entry per deployment folder (a top-level directory
// holding testnet_deployments.json), newest folder first. The UIs read this
// file to populate their deployment selector and to pick the default.
//
// A folder whose book has an AddressManager goes to `deployments`. A folder
// whose book has only a VestingFactory (vesting deployed before the network's
// registry exists) goes to `vestingDeployments`, which only the vesting UI
// reads; such a folder must name its chain in chain.json. Any folder may carry
// chain.json; without one, `chain` is null and the UIs keep their own default.
//
//   node .github/scripts/build-index.mjs            # writes index.json
//   node .github/scripts/build-index.mjs --check    # exits 1 when index.json is stale
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The script lives in .github/scripts/ so that the repository root holds only
// deployment folders: the UIs list the root's folders as deployments.
const root = join(new URL(".", import.meta.url).pathname, "..", "..");
const BOOK = "testnet_deployments.json";

function git(...args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
}

function label(name) {
  return name
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => (/^\d/.test(w) ? w : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}

/** Unix seconds (git %ct) to a UTC ISO string; null for an uncommitted folder. */
function isoUtc(seconds) {
  return seconds ? new Date(Number(seconds) * 1000).toISOString() : null;
}

const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

/** The book's set with an AddressManager; failing that, its set with only a VestingFactory. */
function bookInfo(file) {
  const json = JSON.parse(readFileSync(file, "utf8"));
  let vestingOnly = null;
  for (const [network, sets] of Object.entries(json)) {
    if (!sets || typeof sets !== "object") continue;
    for (const [set, addresses] of Object.entries(sets)) {
      if (!addresses || typeof addresses !== "object") continue;
      if ("AddressManager" in addresses) {
        return { kind: "full", network, set, addressManager: addresses.AddressManager };
      }
      if ("VestingFactory" in addresses && !vestingOnly) {
        vestingOnly = { kind: "vesting", network, set, vestingFactory: addresses.VestingFactory };
      }
    }
  }
  if (vestingOnly) return vestingOnly;
  throw new Error(`${file}: no deployment set with an AddressManager or a VestingFactory`);
}

/** The folder's chain.json, checked; null when the folder has none. */
function chainInfo(name) {
  const file = join(root, name, "chain.json");
  if (!existsSync(file)) return null;
  const c = JSON.parse(readFileSync(file, "utf8"));
  if (!Number.isSafeInteger(c.chainId) || c.chainId <= 0) throw new Error(`${file}: chainId must be a positive integer`);
  if (typeof c.name !== "string" || !c.name) throw new Error(`${file}: name is required`);
  if (typeof c.rpcUrl !== "string" || !c.rpcUrl.startsWith("https://")) throw new Error(`${file}: rpcUrl must be an https URL`);
  if (c.explorerUrl != null && (typeof c.explorerUrl !== "string" || !c.explorerUrl.startsWith("https://"))) {
    throw new Error(`${file}: explorerUrl must be an https URL or null`);
  }
  return { chainId: c.chainId, name: c.name, rpcUrl: c.rpcUrl, explorerUrl: c.explorerUrl ?? null };
}

const folders = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith(".") && existsSync(join(root, d.name, BOOK)))
  .map((d) => d.name);

const entries = folders.map((name) => {
  const book = `${name}/${BOOK}`;
  const info = bookInfo(join(root, book));
  const chain = chainInfo(name);
  if (info.kind === "vesting" && !chain) throw new Error(`${name}: a vesting-only folder needs chain.json`);
  const address = info.kind === "full" ? info.addressManager : info.vestingFactory;
  if (!ADDRESS.test(address)) throw new Error(`${book}: ${info.kind === "full" ? "AddressManager" : "VestingFactory"} is not an address`);
  const created = isoUtc(git("log", "--diff-filter=A", "--format=%ct", "--reverse", "--", book).split("\n")[0]);
  const updated = isoUtc(git("log", "-1", "--format=%ct", "--", name));
  const labelFile = join(root, name, "LABEL");
  const customLabel = existsSync(labelFile) ? readFileSync(labelFile, "utf8").trim() : "";
  const commitFile = join(root, name, "COMMIT");
  const commit = existsSync(commitFile) ? readFileSync(commitFile, "utf8").trim() : null;
  const entry = {
    name,
    label: customLabel || label(name),
    path: name,
    book,
    abi: existsSync(join(root, name, "abi")) ? `${name}/abi` : null,
    readme: existsSync(join(root, name, "README.md")) ? `${name}/README.md` : null,
    network: info.network,
    set: info.set,
    ...(info.kind === "full" ? { addressManager: info.addressManager } : { vestingFactory: info.vestingFactory }),
    chain,
    consensusCommit: commit,
    createdAt: created,
    updatedAt: updated,
  };
  return { kind: info.kind, entry };
});

// Newest folder first: ordered by the commit that added the folder's book.
const newestFirst = (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || a.name.localeCompare(b.name);
const deployments = entries.filter((e) => e.kind === "full").map((e) => e.entry).sort(newestFirst);
const vestingDeployments = entries.filter((e) => e.kind === "vesting").map((e) => e.entry).sort(newestFirst);

const index = {
  $schema: "./index.schema.json",
  repository: "genlayerlabs/genlayer-networks",
  generatedAt: new Date().toISOString(),
  commit: git("rev-parse", "HEAD"),
  deployments,
  vestingDeployments,
};

const out = join(root, "index.json");
const next = JSON.stringify(index, null, 2) + "\n";
if (process.argv.includes("--check")) {
  const current = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : null;
  const same =
    current &&
    JSON.stringify(current.deployments) === JSON.stringify(index.deployments) &&
    JSON.stringify(current.vestingDeployments ?? []) === JSON.stringify(index.vestingDeployments);
  if (!same) {
    console.error("index.json is stale: run `node .github/scripts/build-index.mjs`");
    process.exit(1);
  }
  console.log("index.json is up to date");
} else {
  writeFileSync(out, next);
  console.log(`index.json: ${deployments.length} deployments (${deployments.map((d) => d.name).join(", ")})`);
  console.log(`  ${vestingDeployments.length} vesting-only (${vestingDeployments.map((d) => d.name).join(", ")})`);
}
