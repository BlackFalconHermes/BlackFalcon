import {createPublicKey,verify} from "node:crypto";
import {PublicKey,TransactionInstruction,TransactionMessage,VersionedTransaction,VersionedMessage,ComputeBudgetProgram} from "@solana/web3.js";
import {createUmi} from "@metaplex-foundation/umi-bundle-defaults";
import {createNoopSigner,publicKey,signerIdentity} from "@metaplex-foundation/umi";
import {create,mplCore,ruleSet} from "@metaplex-foundation/mpl-core";
import {encode58,wallet} from "./payments.js";
import {normalizeMetadata,defaultsFor} from "./nft-metadata.mjs";
const LIGHTHOUSE=new PublicKey("L2TExMFKdjpN9kozasaurPirfHy9P8sbXoAN1qA3S95");
export async function prepareMint(c,o,address){
 const payer=wallet(o.payer),assetKey=wallet(address);if(payer.equals(assetKey)||await c.getAccountInfo(assetKey,"finalized"))throw Error("Choose a fresh asset address");
 const m=normalizeMetadata(o.nft_metadata||defaultsFor(o)),umi=createUmi(c.rpcEndpoint).use(mplCore()).use(signerIdentity(createNoopSigner(publicKey(o.payer))));
 const asset=createNoopSigner(publicKey(address)),plugins=m.royaltyBps?[{type:"Royalties",basisPoints:m.royaltyBps,creators:[{address:publicKey(o.payer),percentage:100}],ruleSet:ruleSet("None")}]:[];
 const builder=create(umi,{asset,name:m.name,uri:o.metadata_uri,owner:umi.identity.publicKey,plugins});
 const instructions=builder.getInstructions(umi).map(i=>new TransactionInstruction({programId:new PublicKey(i.programId),keys:i.keys.map(k=>({pubkey:new PublicKey(k.pubkey),isSigner:k.isSigner,isWritable:k.isWritable})),data:Buffer.from(i.data)}));
 const bh=await c.getLatestBlockhash("confirmed"),message=new TransactionMessage({payerKey:payer,recentBlockhash:bh.blockhash,instructions}).compileToV0Message(),tx=new VersionedTransaction(message);
 const sim=await c.simulateTransaction(tx,{sigVerify:false,commitment:"confirmed",accounts:{encoding:"base64",addresses:[o.payer]}});
 if(sim.value.err)throw Error("Mint simulation failed. Check your SOL balance and try again after reviewing the fees.");
 const fee=(await c.getFeeForMessage(message,"confirmed")).value;if(fee==null)throw Error("Mint fee unavailable");
 const before=await c.getBalance(payer,"confirmed"),after=sim.value.accounts?.[0]?.lamports;const debit=typeof after==="number"?Math.max(fee,before-after):null;
 return {message:Buffer.from(message.serialize()).toString("base64"),transaction:Buffer.from(tx.serialize()).toString("base64"),lastValidBlockHeight:bh.lastValidBlockHeight,feeLamports:fee,estimatedDebitLamports:debit};
}
export function matchesMintMessage(expected64,message,payer,asset){
 try{const expected=VersionedMessage.deserialize(Buffer.from(expected64,"base64"));if(message.header.numRequiredSignatures!==2||expected.header.numRequiredSignatures!==2||message.recentBlockhash!==expected.recentBlockhash||message.addressTableLookups?.length||expected.addressTableLookups?.length)return false;const keys=message.staticAccountKeys.slice(0,2).map(String);if(keys[0]!==payer||keys[1]!==asset)return false;if(Buffer.from(message.serialize()).toString("base64")===expected64)return true;const a=TransactionMessage.decompile(expected),b=TransactionMessage.decompile(message),filtered=b.instructions.filter(i=>!i.programId.equals(ComputeBudgetProgram.programId)&&!i.programId.equals(LIGHTHOUSE));return a.payerKey.equals(b.payerKey)&&a.instructions.length===filtered.length&&a.instructions.every((ix,n)=>{const j=filtered[n];return ix.programId.equals(j.programId)&&Buffer.from(ix.data).equals(Buffer.from(j.data))&&ix.keys.length===j.keys.length&&ix.keys.every((k,l)=>k.pubkey.equals(j.keys[l].pubkey)&&k.isSigner===j.keys[l].isSigner&&k.isWritable===j.keys[l].isWritable)})}catch{return false}
}
export function signedMint(o,raw64){if(typeof raw64!=="string"||raw64.length>1644||!/^[A-Za-z0-9+/]+={0,2}$/.test(raw64))throw Error("Invalid signed mint");const raw=Buffer.from(raw64,"base64"),tx=VersionedTransaction.deserialize(raw),message=Buffer.from(tx.message.serialize());if(raw.length>1232||!Buffer.from(tx.serialize()).equals(raw)||!matchesMintMessage(o.mint_message_b64,tx.message,o.payer,o.mint_address)||tx.signatures.length!==2)throw Error("Mint transaction differs from approved NFT");for(let i=0;i<2;i++){const key=createPublicKey({key:Buffer.concat([Buffer.from("302a300506032b6570032100","hex"),tx.message.staticAccountKeys[i].toBuffer()]),format:"der",type:"spki"});if(!verify(null,message,key,tx.signatures[i]))throw Error("Mint signature is missing or invalid")}return {raw,signature:encode58(tx.signatures[0])}}
