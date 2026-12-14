# genlayer-networks

Deployed contract addresses and ABIs of every GenLayer consensus network, one folder per
deployment:

| Folder | Network | Deployment set |
| --- | --- | --- |
| `clarke/` | Bradbury rollup (Orbit, chain 4221), public testnet | `deployment_clarke` |
| `bradbury-phase-3/` | Bradbury rollup (Orbit, chain 4221) | `deployment_bradbury_phase_3` |
| `bradbury-phase-2/` | Bradbury rollup (Orbit, chain 4221) | `deployment_bradbury_phase_2` |
| `phantom-bradbury/` | Bradbury rollup (Orbit, chain 4221), private | `deployment_phantom_bradbury` |
| `pre-phantom-bradbury/` | Bradbury rollup (Orbit, chain 4221), rehearsal | `pre_deployment_phantom_bradbury` |
| `bradbury/` | zkSync OS testnet (Bradbury Phase 1) | `deployment_bradbury` |
| `asimov/` | zkSync OS testnet | `deployment_asimov_phase5` |
| `mainnet/` | GenLayer Chain (chain 42424242), mainnet: vesting grants only so far | `deployment_mainnet` |

Each folder holds:

- `testnet_deployments.json`: the deployment book as written by genlayer-consensus
  (`{ "<network>": { "<deployment set>": { "<Contract>": "0x…" } } }`).
- `COMMIT`: the genlayer-consensus commit the deployment was built from.
- `abi/`: the Hardhat artifacts of the deployed contracts, when kept.
- `README.md`: key addresses, parameters and custody notes (newer folders).
- `vesting-cache.json` (optional): every grant of the folder's VestingFactory, read at one block, which the
  vesting UI shows on a first visit before reading the chain. Written by
  `scripts/build-vesting-cache.mjs` in genlayer-consensus-vesting.
- `chain.json` (optional): `{ chainId, name, rpcUrl, explorerUrl }` of the chain the deployment
  lives on. Required for a vesting-only folder; without it the UIs use their own default chain.

## index.json

`index.json` lists every folder, newest first, with its network key, deployment set, AddressManager,
chain and timestamps (see `index.schema.json`). A folder whose book has a `VestingFactory` but no
`AddressManager` (vesting deployed before the network's registry, as in `mainnet/`) is listed under
`vestingDeployments` instead of `deployments`, so it never becomes the default of a UI that needs
an AddressManager; only the vesting UI reads it, and shows it read-only. It is rebuilt by the "Rebuild deployment index"
workflow on every push to `main`; to refresh it locally run `node .github/scripts/build-index.mjs`.

The UIs read it from
`https://raw.githubusercontent.com/genlayerlabs/genlayer-networks/main/index.json`:

- [genlayer-consensus-monitor](https://github.com/genlayerlabs/genlayer-consensus-monitor)
- [genlayer-consensus-vesting](https://github.com/genlayerlabs/genlayer-consensus-vesting)
- [genlayer-consensus-governance](https://github.com/genlayerlabs/genlayer-consensus-governance)

Each lists the folders in its deployment selector, opens on the newest folder the first time, and
remembers the choice in the browser. "Newest" is the folder whose deployment book was committed
most recently, so a new deployment becomes the default as soon as its folder lands on `main`.

## Adding a deployment

The repository root holds only deployment folders (plus files): the UIs list the root's folders as
deployments. Tooling lives under `.github/` (the index builder is `.github/scripts/build-index.mjs`).

1. Create `<name>/` with `testnet_deployments.json`, `COMMIT` and, when available, `abi/` and a
   `README.md`. Folder names are lowercase with dashes; the selector label is derived from them
   (`bradbury-phase-2` reads "Bradbury Phase 2").
2. Run `node .github/scripts/build-index.mjs` and commit `index.json` with the folder (the workflow would
   otherwise add a second commit).
