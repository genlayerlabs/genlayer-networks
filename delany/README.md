# deployment_delany

Delany is an internal test network on the Bradbury rollup (GenLayer Orbit testnet, chain id 4221,
native GEN), used for node and stress testing. It has the Clarke staking, fee and timing parameters
and its own fresh contracts. It shares chain 4221 with Clarke, Bradbury Phase 2, Bradbury Phase 3
and Phantom Bradbury, so the networks are told apart by contract address.

- Release: [`v0.6.1`](https://github.com/genlayerlabs/genlayer-consensus/releases/tag/v0.6.1)
  (`genlayerlabs/genlayer-consensus@02d00d1d0f1524d5622d93d6759968ee42460d18`, the PR #2125 merge on `v0.6-dev`).
- Deployed 2026-11-26 with the Ansible set `ansible-deployment/sets/delany.env`.
- Its implementations have the same bytecode as Clarke's deployment of 2026-11-26, apart from the
  addresses of the linked libraries.
- Never upgraded: every proxy still points at the implementation in the book.
- No Governance stack. Inflation comes from a mock escrow. The vesting stack has no schedules.

Files:

- `testnet_deployments.json`: the deployment book, key `genlayerOrbitTestnet.deployment_delany`.
- `abi/`: Hardhat artifacts from the `v0.6.1` build (the same files as Clarke's original `abi/`),
  without the Governance and Arbitrum bridge contracts, which Delany does not deploy.
- `COMMIT`: the release commit.

## Key addresses

| Contract | Address |
| --- | --- |
| AddressManager (sealed) | `0xa9A6A050B0b76cBC7f2C398EbA5028F0eB9D8731` |
| ConsensusMain / ConsensusMainWithFees | `0xF891870528B60170ba0Def7453DC5E27dD6b2633` |
| ConsensusData | `0xf4350B29218C4548C803Efd0767301d1Ef6b5221` |
| TransactionManager | `0x4Ae9725A9aAd0f666dF74557609C8fb08fc05752` |
| FeeManager | `0x2CCb01Eb7D369398d884c8BD919f5D1364fbE1E3` |
| FeesProcessor | `0x552fDd8cB135E0FbC3244aE24AE782eee5F0FAa2` |
| Staking | `0xb1B7981c5C470A9445A9C05aFB1D68f343F768ef` |
| ValidatorWalletFactory | `0x563a8583703D63A27678E9090EF5eaf2Af698E6B` |
| GhostFactory | `0x289b2B0Fc142DB09cAF2088c5B0eD6Cf285754D8` |
| Idleness | `0x2dA254ac42EbEb2D3E4Ac6b793d32E7DFD33dcf8` |
| VestingFactory (no schedules) | `0x76FeDb4E25A7d13C999bb0d965987A4a7f40AB65` |
| DeepthoughtReserve (placeholder, use the `DeepthoughtReservePlaceholder` ABI) | `0x40FF8A4c56178aeB62F363c3E345289c24c80097` |
| MockOrbitInflationEscrow (test only) | `0x45D7Aacf54eA432a3Ada95cBB9724c4EF3f15FB7` |
| MockOrbitInflationFeeVault (test only) | `0x8Ff3F115D66a862893ca5574AEe712dF231c1788` |
| Deployer and owner | `0x913C8cA13923BFF9F6459e1f2630c39A1E15A2EE` |

## Parameters

Read from the chain on 2026-12-28 (epoch 364).

| Parameter | Value |
| --- | --- |
| Validator minimum stake | 42,000 GEN |
| Delegator minimum stake | 42 GEN |
| Epochs after 0 | 259,200 s (72 h) while the network is idle, threshold 300 s; it was 1,800 s and is lowered again for test runs |
| Timeouts (activate, propose, commit, reveal, decided, leaderReveal) | 60, 300, 300, 60, 600, 60 s |
| Seat chunk gas floor | 22,400,000 |
| Inflation | mock escrow, funded for epochs 0 to 499 |
| Governance | not deployed; the deployer owns the protocol contracts |
