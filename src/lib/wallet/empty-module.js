// Stub for @base-org/account (Coinbase "Base Account" smart wallet SDK).
// @wagmi/connectors lazily imports it for the baseAccount connector, which this site never offers.
// The real package drags in @coinbase/cdp-sdk and its optional x402 payment peers, which break the build.
// See next.config.ts → turbopack.resolveAlias. To offer Base Account later, remove the alias.
export function createBaseAccountSDK() {
  throw new Error('Base Account connector is not enabled on this site.');
}
