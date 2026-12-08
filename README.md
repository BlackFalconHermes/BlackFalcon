# Black Falcon

Independent AI film studio and Solana mainnet asset creator.

Production: https://black-falcon.vercel.app

Mainnet only. Founder-only API access; no automatic spending or server wallet. Configure `.env.example` values as Vercel environment variables. Public marketplace, payments and fungible token are not implemented. Live paid integrations remain untested. Publication requires commercial rights and moderation review.

## Network and vault
Public `/api/network` reads finalized Solana mainnet slot and height (cached); its Helius credential stays server-side, with public RPC fallback. `/api/vault` is a private read-only founder-authenticated list/detail endpoint. The studio is also at `/studio`. No artificial activity or public job data is generated.
