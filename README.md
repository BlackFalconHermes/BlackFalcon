# Black Falcon

Independent AI film studio and Solana mainnet asset creator.

Production: https://www.blackfalconhermes.dev/

Mainnet only. Founder-only API access; no automatic spending or server wallet. Configure `.env.example` values as Vercel environment variables. Public marketplace, payments and fungible token are not implemented. Live paid integrations remain untested. Publication requires commercial rights and moderation review.

## Network and vault
Public `/api/network` reads finalized Solana mainnet slot and height (cached); its Helius credential stays server-side, with public RPC fallback. `/api/vault` is a private read-only founder-authenticated list/detail endpoint. The studio is also at `/studio`. No artificial activity or public job data is generated.

## Creator accounts
Set NEXT_PUBLIC_PRIVY_APP_ID and PRIVY_APP_SECRET; optionally NEXT_PUBLIC_PRIVY_CLIENT_ID. Enable email and Solana external-wallet login and allow the production origin in Privy. /account and /api/creator/vault provide authenticated private draft storage; no paid generation or minting for creators yet. Founder jobs remain isolated.

## Creator mainnet checkout
Set FALCON_TREASURY_ADDRESS to a dedicated controlled Solana wallet, and FALCON_PAYMENTS_ENABLED=true only when ready to accept real payments. Five-second films: 0.50/1/2 USDC or SOL quote. The exact signed transaction is stored before broadcast; refresh order for finalization and generation. No automated retry of ambiguous provider submissions. Founder review desk /founder/reviews handles rights review and manually signed refunds. Reconcile treasury transactions before refund retries. NFT publication still requires NFT_PUBLICATION_ENABLED=true. No marketplace. No private keys on server. Provider video links are shareable.
