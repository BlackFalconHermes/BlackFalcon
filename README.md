# Black Falcon

Independent AI film studio and Solana mainnet asset creator.

Production: https://black-falcon.vercel.app

Mainnet only. Founder-only API access; no automatic spending or server wallet. Configure `.env.example` values as Vercel environment variables. Public marketplace, payments and fungible token are not implemented. Live paid integrations remain untested. Publication requires commercial rights and moderation review.

## Network and vault
Public `/api/network` reads finalized Solana mainnet slot and height (cached); its Helius credential stays server-side, with public RPC fallback. `/api/vault` is a private read-only founder-authenticated list/detail endpoint. The studio is also at `/studio`. No artificial activity or public job data is generated.

## Creator accounts
Set NEXT_PUBLIC_PRIVY_APP_ID and PRIVY_APP_SECRET; optionally NEXT_PUBLIC_PRIVY_CLIENT_ID. Enable email and Solana external-wallet login and allow the production origin in Privy. /account and /api/creator/vault provide authenticated private draft storage; no paid generation or minting for creators yet. Founder jobs remain isolated.
