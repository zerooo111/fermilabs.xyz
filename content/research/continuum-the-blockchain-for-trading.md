---
title: "Continuum - The Blockchain for Trading"
subtitle: "TradFi meets DeFi"
description: "Continuum is a layer 1 for perps with verifiable FIFO ordering at 0.1 ms resolution, deterministic execution and under 10 ms effective finality."
summary: "Continuum is a layer 1 blockchain built for trading. Proof of Sequence orders transactions first-in, first-out at 0.1 ms resolution, ContCore executes them deterministically as they arrive, and ContBFT consensus adds economic finality. Leaders must include transactions within about 2–3 ms, without seeing their contents, or face slashing."
date: 2026-03-08
author: Seldon
topics: [verifiable-sequencing]
substack: https://seldonfromfermi.substack.com/p/continuum-the-blockchain-for-trading
---

Introducing Continuum - a perps specific L1, with verifiable fair ordering, fast effective finality (<10ms) and high throughput. Continuum is designed to replicate the entire tradFi market microstructure stack in a trustless environment. From transaction inclusion and sequencing, to order processing, matching, and execution - every step is cryptographically verifiable; and any participant to the consensus (either a validator or full node), can independently verify the entire execution lifecycle.

![Continuum architecture: transactions pass through POSq FIFO sequencing, ContCore deterministic execution and ContBFT consensus, with effective finality under 10 ms](/research/img/continuum-the-blockchain-for-trading/1.webp)

The three key components of Continuum Chain are:  
  
1\. Proof of Sequence - Cryptographic fair ordering layer, offering first-in, first-out transaction ordering guarantees at 0.1ms resolution.

2.  ContCore - Deterministic execution layer, processing transactions in real time as soon as they’re included in the POSq transaction log. This eliminates delays caused due to “batching” of transactions into blocks. It is also a highly optimized, high throughput environment written in rust, capable of handling 100K+ TPS.
    
3.  ContBFT - custom consensus layer, to lock in the state transition computed by the above 2 layers with economic finality.
    

**I. A Taxonomy of transaction inclusion & sequencing rules**

The method by which a blockchain determines the exact order of operations in a block is a primary battleground for network performance, fairness, and MEV. Across Layer 1 ecosystems, networks handle sequencing through two fundamentally different paradigms: **Protocol-Enshrined Rules** and **Validator-Side (Non-Binding) Rules**.

**A. Enshrined Ordering vs Validator Determined Ordering**

We’ve discussed this in past articles, but the difference bears repeating.

-   **Protocol-Enshrined Ordering (Binding):** These are rules hardcoded into the blockchain’s core consensus or state transition logic. If a validator proposes a block that violates these ordering rules, the network will reject the block entirely. It is a matter of strict consensus validity.
    
-   **Validator-Side Ordering (Non-Binding / Out-of-Protocol):** These are software modifications or middleware (like sidecars) that node operators run voluntarily, usually to maximize profit (MEV). The blockchain protocol itself is blind to these rules. If a validator chooses to ignore them and order transactions arbitrarily, the protocol will still accept the block as valid.
    

Today, Hyperliquid is the only major L1 with a fully enshrined ordering rule (i.e., maker priority).

**Out-of-Protocol ordering**

Blockchains like Solana let validators pick ordering rules. This has led to the growth of a fragmented, hotly contested variety of ordering rules preferred by different validators. Here is a quick outline of various block packing rules on Solana, by rough market share, for comparison.

**III. Guarantees offered by Continuum**  
Continuum chain offers the following guarantees, backed by strong cryptographic/consensus assumptions (as explained in each sub-part in future articles/ whitepaper):  
\> Fast inclusion: Transactions are included within ~2-3ms of receipt. Systematic delay / failure to include is a slashable offence.  
\> Verifiable, Blind ordering: Transactions are timelock encrypted - when committing to the ordering of transactions, the leader is blind to the contents - ensuring no content based reordering/MEV is possible.  
\> Fast effective finality: once the leader commits to a transaction queue (and produces a signed receipt), the ordering is final; and the updated state can be calculated immediately. Fast, rolling finality is a key feature as opposed to block/batch based delays on other chains, which allow the leader to wait and “late pack” blocks, to maximise extracted MEV.  
\> Deterministic execution: The ContCore Execution layer is purely deterministic given a canonical sequence of ticks/transactions. This ensures that all full nodes can precompute the updated chain state in real time/ on a continuous basis, without waiting for “canonical” execution, or worrying about any divergences.

**II. From Blocks to Rolling Execution**

The smallest unit of time over which blockchains enforce binding rules today, is the **block.** Protocol consensus is designed, at a high level, to ensure two things:  
1\. The canonical arrangement of blocks in a chain  
2\. The validity of the transactions, as well as the state transition function

Additionally, consensus ensures data availability of the state, gossips/communicates block information etc. But let’s focus on the above two items first.

![Leader-based chains order transactions per block at the leader's discretion; Continuum timestamps them continuously](/research/img/continuum-the-blockchain-for-trading/2.webp)

  
These rules operate at the level of blocks, and do not dictate sub-block architecture.  
Critically, consensus design says *nothing* about how transactions within a block are ordered or selected, only that they’re valid. This discretion at the block building level is the heart of the intrinsic uncertainty, and market structure problems, that plague fully onchain orderbooks today.

Continuum aims to eliminate the leeway, and enshrine behaviour rules at roughly 100x-1000x finer temporal resolution - around **100 microsecond ticks**. Block builders are required to include transactions as soon as received, and order them based on ingress order, while being blinded to the contents.

The method by which we do this is called **Proof of Sequence**. It’s explained in the next article.

**IV. Note on Effective Finality and Continuous Block Building**

i) Soft Confirmations Today  
Today, solana validators can offer soft confirmation, together with POH hashing, that fixes the ordering position of the transaction, as well as indicates likely inclusion - often within 10s of ms from transaction receipt.  
  
A key difference is, the validators are not *required* to do this rapidly. At the sub-block level they can indeed order the transactions as they wish, or delay preconfirmations/ soft confirmations till the end of the block, to extract greater MEV.  
  
This is often seen in practice - on solana, many validators practice “batched” (50ms) or “late” packing, remaining silent for an extended period, and then packing all the transactions in the last few ticks to maximise extracted value.\[2\]

ii) Enshrined Ordering and Inclusion on Continuum

Per Contra, on continuum, leaders are *required* to include incoming transactions in real time, or face slashing, rotation, or lost revenue. This is enforced at the consensus level. Leaders must build blocks on a continuous basis, and include transactions within a narrowly defined window, to stay compliant with the protocol.  
  
Today, models requiring real-time inclusion of transactions default to an entirely trusted, centralised sequencer - eg. Megaeth, lighter, etc. There is no consensus based approach to enshrining real-time inclusion and ordering of transactions - attempts like FOCIL operate at an entirely different temporal resolution, and TEE based approaches are subject to much weaker trust assumptions (eg. no physical access to machines.)

**V. Current Status**  
Continuum is live on public testnet! To checkout the transactions being processed in real time, view our explorer at https://continuum.wtf/  
You can also request to participate as a validator or full node, via this form:  
  
We’ll get back to you within 24 hours!  
  
Blockchains of the future will neither default to trusted ordering, nor entertain performance or market microstructure compromises, relative to TradFi. Transactions will no longer be processed in batches. They will be processed in Continuum.
