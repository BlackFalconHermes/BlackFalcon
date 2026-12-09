# Black Falcon

Independent AI film studio and Solana mainnet asset creator.

Production: https://www.blackfalconhermes.dev/

Mainnet only. Founder-only API access; no automatic spending or server wallet. Configure `.env.example` values as Vercel environment variables. Public marketplace, payments and fungible token are not implemented. Live paid integrations remain untested. Publication requires commercial rights and moderation review.

## Network and vault
Public `/api/network` reads finalized Solana mainnet slot and height (cached); its Helius credential stays server-side, with public RPC fallback. `/api/vault` is a private read-only founder-authenticated list/detail endpoint. The studio is also at `/studio`. No artificial activity or public job data is generated.

## Creator accounts
Phantom-only wallet authentication via a short-lived, site-bound message challenge verified server-side. Configure DATABASE_URL and FALCON_WALLET_AUTH_SECRET (32+ random characters; falls back to existing founder access key for challenge MAC only). No fee for sign-in. Wallet-scoped private drafts and orders; previously created Privy account records are preserved and not automatically migrated. Creator checkout requires matching authenticated wallet.

## Creator mainnet checkout
Set FALCON_TREASURY_ADDRESS to a dedicated controlled Solana wallet, and FALCON_PAYMENTS_ENABLED=true only when ready to accept real payments. Five-second films: 0.50/1/2 USDC or SOL quote. The exact signed transaction is stored before broadcast; refresh order for finalization and generation. No automated retry of ambiguous provider submissions. Founder review desk /founder/reviews handles rights review and manually signed refunds. Reconcile treasury transactions before refund retries. NFT publication still requires NFT_PUBLICATION_ENABLED=true. No marketplace. No private keys on server. Provider video links are shareable.
