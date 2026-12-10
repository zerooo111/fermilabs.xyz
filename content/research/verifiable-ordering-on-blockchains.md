---
title: "Verifiable ordering on Blockchains - Proof of Sequence (POSq)"
subtitle: "The core internal timekeeping mechanism behind Continuum Chain's FIFO guarantees"
description: "How Proof of Sequence (POSq) uses a VDF clock and timelock encryption to prove FIFO transaction ordering at about 0.1 ms resolution."
summary: "Proof of Sequence (POSq) proves the order in which a blockchain leader received transactions. The leader runs a verifiable delay function as a clock with ~100 µs ticks and chains transaction hashes into it, and transactions are timelock-encrypted so they are ordered blind. POSq prevents targeted censorship and reordering; it cannot stop random dropping or network latency advantages."
date: 2026-03-08
author: Seldon
topics: [verifiable-sequencing]
substack: https://seldonfromfermi.substack.com/p/verifiable-ordering-on-blockchains
---

How can we prove the order in which transactions were recieved?  
  
This is the question that drove us to develop Proof of Sequence - a cryptographic ordering system designed to deliver *First-in, First-Out* (FIFO) transaction ordering, in adversarial settings like blockchains.

The goal of POSq is to build a rapidly ordered and timestamped list of transactions as received, in near real-time (~0.1ms ordering resolution). It is designed to minimise or eliminate the discretionary power of the leader/sequencer to profitably reorder incoming transactions. It is also designed to make any systematic biased behaviour detectable, leading to potential slashing/rotation.  
  
*Why does it matter?*  
In previous articles, we have argued that the continous time, FIFO orderbooks are the most efficient market structure based on empirical evidence from traditional finance. FIFO orderbooks drive the most liquid markets with the best spreads empirically. Our goal is to replicate this market structure onchain.  
  
To quote from toly’s original Blog on proof of history:

“One of the most difficult problems in distributed systems is agreement on time. In fact, some [argue](https://grisha.org/blog/2018/01/23/explaining-proof-of-work/) that Bitcoin’s Proof of Work algorithm’s most *essential* feature is functioning as a decentralized clock for the system.”\[1\] Another paper notes the difficulty: “it would require a great deal of structural reform to impose time priority within a decentralized ledger”\[2\]  
  
We’ve also discussed the true cost of MEV in a previous article. Here, we aim to outline how fair ordering is indeed possible on blockchains. In the appendix below, we also outline other approaches to MEV mitigation and fair ordering on blockchains, and how they relate to POSq.  
  
*What does it do?*  
First, let’s clarify what POSq can and cannot guarantee.  
  
1\. POSq cannot guarantee 100% theoretical censorship resistance. No solution without full network level control and packet tracking can guarantee this. However, POSq can guarantee resistance against targeted censorship - the most damaging and economically motivated form of censorship.  
  
*Full* *Censorship resistance* generally means there is no way for the block builder to ignore some transactions/pretend it never received them. This is a very strong property, and single leader blockchains cannot guarantee this in the absolute - best they can do, is offer frequent leader rotation - to offer eventual inclusion, if one leader is choosing to censor you. For POSq, that means that if the leader chooses to *grief* - i.e. drop say 5% of transactions randomly, there is limited recourse. This is a fundamental design limit of networking in adversarial environments.  
  
1B. POSq can guarantee *Resistance against targeted censorship:* This means someone censoring or delaying specific transactions based on particulars of the sender or the transaction content. Think censoring the market makers to allow pick off by takers, censoring certain oracle price updates to allow the leader to profit of stale prices, and so on. Censorship, delay, and targetted re-ordering are some of the key mechanisms used for toxic MEV more broadly \[link\].  
POSq guarantees resistance to this form of targetted/profitable censorship, by encrypting incoming transactions. Without being aware of the content of the transactions, the most the leader can do is *greifing* as defined above.

2.  POSq cannot eliminate network latency advantages: This is self evident with any single leader model - we cannot beat the speed of light. Thus, someone located further from the leader will have their transaction reach later than someone located closer. In practice, we expect highly latency-sensitive traders will choose to run colocated bots in the same region, that automatically action on relevant information. In any case, no highly latency sensitive use case ever involves humans in the loop (human reaction time itself is ~200ms) - so the location of the user is largely irrelevant for millisecond scale latency competition.
    
3.  POSq can guarantee temporal ordering of accepted transactions, or produce evidence of delay/witholding.
    

So how does it actually work?  
  
*How does it work?*  
POSq Design  
  
We describe the full approach in much greater technical detail in our whitepaper. Consider this a broad strokes overview of the key components, and the properties they provide.  
  
The key components of the design can be understood as follows:  
  
1\. The leader/block builder runs an internal Verifiable Delay Function (VDF) as an internal clock (configuration, difficulty retargeting, security properties explained in WP). The VDF is tuned to perform *n* repeated RSA squaring per “tick”, such that a tick is ~100 microseconds. Each tick, any transactions arriving in that time period are included in that slot. The transaction hash(es) are further incorporated in the seed for the generation of the next tick. This is essentially like combining Proof of History hash-chaining with a proof-of-elapsed time (VDF) - so that the transaction position is linked to actual passage of time.

![Verifiable delay function chain: orders A, B and C are assigned to ticks t1 to t3, each tick 100 microseconds](/research/img/verifiable-ordering-on-blockchains/1.webp)

2.  Incoming transactions are timelock encrypted using a special type of VDF (trapdoor) to generate a key that takes *n* *ms* to unlock. Timelock encryption allows commit-reveal properties without the added overhead of a second “reveal transaction”, and also removes the second transaction as a censorship target. This clean construction ensures that when the leader includes transactions in step (1), it does so *Blindly- i.e. without awareness of the contents of the transactions.* This is critical for fair ordering in an untrusted sequencer model.
    
    ![Timeline in milliseconds: a transaction is included first and decrypted later on the VDF clock](/research/img/verifiable-ordering-on-blockchains/2.webp)
    
3.  Decrypted transactions are executed deterministically. Once ordering is final, all participants/full nodes can independently compute the updated state of the blockchain in near real time (target timelock duration is ~5ms delay). Since the state transition is deterministic upon the canonical ordered stream, and since the sequencer commits to the ordering in continous real time, the effective finality of the POSq enabled continuum chain is 5-10 ms for colocated participants. While economic finality takes longer (~100ms), this is the **fastest effective finality of any layer-1 blockchain today**.
    

  
  
The full architecture of the Continuum Blockchain also includes the following key components:  
1\. Proof Of Sequence  
2\. ContCore Execution  
3\. ContBFT consensus

![Continuum stack: Proof of Sequence, ContCore execution and ContBFT consensus](/research/img/verifiable-ordering-on-blockchains/3.webp)

  
  
This article was focused on the Proof Of Sequence layer. Other components to be explored in upcoming articles.  
  
**Comparison: Fair ordering approaches in blockchains today**

The goal of eliminating discretionary reordering by leaders and sequencers has existed for a while. Earlier work has explored auctions, decentralized committees, threshold encryption, formal consensus extensions, and shared sequencing layers.  
  
Two key aspects separate the present work:  
i) the focus on passage of actual time (proof of elapsed time), rather than purely logical ordering; and  
ii) the resolution of time the ordering is guaranteed at - POSq uses sub 1ms timestamping, most approaches operate at 500ms - 10s “block time” granularity at best.  
  
Here we outline some of the other key approaches to “Fair Ordering” in blockchains -

**1\. Private Order Flow and MEV Auctions**  
Flashbots Auction (2020 onward) introduced sealed-bid bundle submission via private RPCs, allowing users and searchers to express preferred ordering without exposing transactions to the public mempool. This decoupled MEV extraction from block proposal and reduced generalized frontrunning for participating flows. SUAVE (Single Unifying Auction for Value Expression, Flashbots 2022) generalizes the concept into a plug-and-play L0 network: users submit signed *preference expressions* (intents or conditional bundles) rather than raw transactions; a decentralized network of executors and builders competes in a unified cross-domain auction to deliver optimal execution while sharing MEV surplus. These systems redistribute value effectively and provide pre-confirmation privacy, but the sequencer or builder still sees plaintext content before final ordering and can therefore perform targeted reordering or selective inclusion for profit.

**2\. Decentralized Oracle-Based Sequencing**  
Chainlink Fair Sequencing Services (FSS, proposed 2020, integrated with Arbitrum and others) replaces a single sequencer with a decentralized oracle network (DON). Nodes ingest transactions (or monitor the mempool), reach consensus on arrival order, attach nonces or batch them, and forward the ordered stream to the target contract or rollup. FSS is explicitly policy-agnostic: it supports simple first-come-first-served, threshold decryption after ordering, or the stronger Aequitas ordering rule (if a supermajority of nodes received tx₁ before tx₂, tx₁ cannot be delivered after tx₂). Phase-one deployments use encryption to hide content during ordering; phase-two adds Aequitas for receive-time fairness. FSS demonstrably lowers gas costs and MEV on rollups but inherits the latency of multi-party consensus (typically hundreds of milliseconds to seconds) and requires an honest-majority oracle committee.

3.  **Threshold Encryption and Encrypted Mempools**  
    Shutter Network lets users encrypt transactions under a threshold scheme managed by a Keypers committee. Builders commit to inclusion of ciphertexts blindly; after ordering is finalized, a threshold of Keypers releases decryption shares. Analogous systems include Ferveo (Anoma), Helix, and the FAIR protocol (SKALE, Proof-of-Encryption consensus). These approaches elegantly blind content against targeted censorship and frontrunning while preserving deterministic execution post-decryption. Trade-offs include key-generation and decryption overhead, DoS attack surface on the committee, and the absence of fine-grained verifiable timestamps ordering remains block- or slot-based rather than continuous.  
    Solana’s upcoming MCP approach, in some designs, also includes threshold encryption. However, as with any distributed, trustless system, having a collective notion of “time” across different validators is nearly impossible.
    

3.  **Consensus-Level Order-Fairness Protocols**  
    Academic work has formalized *order-fairness* as a third property alongside consistency and liveness. Aequitas (2020) introduced γ-batch (block-order) fairness: if ≥γ fraction of nodes receive tx₁ before tx₂, tx₁ cannot appear in a later block (cycles are collapsed into the same block via dependency graphs built from FIFO-broadcast logs). The protocol is a black-box compiler over any existing BFT primitive and works in both synchronous and asynchronous models (f < n/3 or weaker).  
      
    Themis (2021) refines this into a faster leader-based, partially-synchronous design achieving the same γ-batch guarantee with improved communication complexity and practical latency. Subsequent variants (Rashnu, Quick-order-fairness, DAG-based extensions) optimize further. These protocols deliver the strongest cryptographic guarantees for receive-order fairness in permissioned or consortium settings; however, they incur O(n²) communication in the worst case, and tolerate only modest Byzantine fractions. In effect, the ordering resolution is once again >2\*RTT between validators, leading to ~500ms + ordering granularity for geo distributed validators.
    
4.  **Shared Sequencers and Hybrid Designs**  
    Espresso Sequencer (2024 onward), Radius, and Astria provide decentralized shared sequencing as a service for rollups: HotShot consensus (or equivalent) plus builder-exchange protocols allow specialized builders to propose ordered bundles while the sequencer network only certifies availability and ordering. Espresso explicitly supports encrypted mempools and fair-ordering plugins (including Timeboost—an auction for “time-advantage” slots on top of FCFS). These layers improve liveness and censorship resistance over single-sequencer rollups and enable cross-rollup atomicity, yet they remain slot-based (no continuous 100 μs ticks), rely on committee decentralization for fairness.
    
5.  **VDF and Pure Time-Based Approaches**  
    Solana’s Proof-of-History provides continuous hash-chained timestamps but offers no content blinding—leaders see and can reorder plaintext. Standalone VDF timelocks (e.g., StarkWare VeedDo, Chia Timelords) enforce commit-reveal delays measured in minutes, far too slow for real-time markets.
    

These systems show interesting approaches to limiting discretionary windows of reordering for block builders. However, they all either (i) require full decentralization of the sequencer (adding unacceptable latency), (ii) reveal content before ordering is finalized, or (iii) operate at block granularity without cryptographically attested sub-millisecond receipt timestamps.  
  
To our knowledge, POSq is the first practical implementation of verifiable fair ordering on blockchains, at ms resolution.
