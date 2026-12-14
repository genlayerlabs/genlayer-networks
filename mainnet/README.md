# deployment_mainnet

GenLayer Chain mainnet (chain id 42424242, native GEN). It holds the token-launch vesting grants. Only the
vesting stack exists on this chain so far: there is no AddressManager and no Staking, so the
book holds the VestingFactory alone and the folder is listed under `vestingDeployments` in
`index.json`, not under `deployments`. The vesting UI shows these grants read-only.

- Vesting code built from `genlayerlabs/genlayer-consensus@43ba2b55431d185e0927b51117ea675b5743ff96`
  on `audit/octane-token-vesting-orbit` (`COMMIT`).
- The book's network key is `genlayerMainnet`, the Hardhat network name in genlayer-consensus. The
  file keeps the name `testnet_deployments.json` because every folder and UI expects that name.
- `chain.json` gives the chain and its RPC for the UIs. The explorer URL is left null until it is
  public.

When the network's AddressManager is deployed, add it to the book: the folder then moves to
`deployments` and the vesting UI switches to its full flow, transactions included.

## Key addresses

| Contract | Address |
| --- | --- |
| VestingFactory (transparent proxy) | `0x848562C547FCceBF938DFcf302083e0c1cBb234F` |
| VestingBeacon (owned by the factory) | `0xAabC9E1a4780ff8Bfa96ae3F0C50b45B662C1f47` |
| Factory owner and ProxyAdmin owner: Foundation admin Safe | `0xED5e6ffDFCd6F3FD59C9f0b79c6033ecBe69447E` |

Beacon and owner are as recorded in genlayer-consensus
`audits/octane-token-vesting-2026-10/VESTING-DELTA.md`; check them on-chain before relying on them.
