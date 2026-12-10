---
title: "Fermi v1: Designing a FIFO perps exchange on Solana"
subtitle: ""
description: "Fermi v1 is a fully onchain perps DEX on Solana that enforces sub-millisecond FIFO ordering and shows the resulting state in under 2 ms."
summary: "Fermi v1 is a fully onchain perpetuals exchange on Solana. Continuum's POSq sequencer gives every order a sequence number and the Solana program executes the queue strictly in that order, so leader reordering has no effect. Because execution is deterministic, Fermi shows the resulting state in under 2 ms, and users can still act directly onchain, with a ~3 s delay, if the sequencer is down."
date: 2026-04-14
author: Seldon
topics: [market-microstructure]
substack: https://seldonfromfermi.substack.com/p/fermi-v1-designing-a-fifo-perps-exchange
---

Much has been said about market structure issues as a blocker to building a leading perps DEX on Solana.[\[1\]](https://x.com/therealchaseeb/status/2036828912181977290)[\[2\]](https://www.anza.xyz/blog/the-internet-capital-markets-roadmap)[\[3\]](https://x.com/yettisheep4/status/2024445130338365621). The recurring theme is that lack of deterministic ordering, and downstream uncertainity in execution, is the core issue preventing liquid markets with tight spreads.[\[4\]](https://x.com/minnus/status/2040162624025813007)

We posit that continous time, FIFO orderbooks remain the most efficient market structure for price discovery, depth, liquidity, and supporting trading volumes.  
  
Today we present Fermi v1, a fully-onchain perps DEX on Solana, with Application Controlled Sequencing (ACE) enforcing a fine-grained (<1ms) FIFO rule. We think this is a critical design choice that allows us to have the best of both worlds - realtime optimistic execution, fair ordering of transactions, and robust onchain guantees of acccess, execution, and settlement on Solana.

## Core Design - First Queue, then Execute

Our fully onchain orderbook perpetuals exchange is designed by incorporating the best aspects from robust and tested codebases, and formally verified end-to-end.\[1\] The onchain programs are source available, with some components open-sourced under GPL.\[2\]

The core approach is an AMQ ([Asynchronous Market Queue](https://www.temporal.xyz/writings/application-controlled-execution-ace-through-asynchronous-market-queues-amqs)) that enforces FIFO. The design relies on the pre-assignment of sequence numbers to all incoming transactions (using the POSq scheme, explained below). Users can instantly (<1ms for colocated participants) see the queue position upon txn submission in the Continuum explorer, as well as the optimistic pre-play of updated state.[\[5\]](https://www.temporal.xyz/writings/application-controlled-execution-ace-through-asynchronous-market-queues-amqs)

![Continuum assigns FIFO sequence numbers; the Solana leader may reorder transactions, but the onchain execution queue runs them in sequence order](/research/img/fermi-v1-designing-a-fifo-perps-exchange/1.webp)

Transaction intents are sent onchain by a relayer/bridge on behalf of the user. It is added to the execution queue. Notably, any reordering by validators/leaders at this stage is irrelevant - because once added to the queue, orders are “cranked”, or executed, strictly in ascending sequence number. **This removes the power of the leader to decide the order in which transactions execute.**

To handle edge cases and delayed inclusion, there is a max\_wait (currently configured to 6 slots) before an unrecieved (or failing) order can be skipped. With our submission pipeline (multiple RPCs with SWQoS, plus priority fees), this gives us well over p99 inclusion guarantees, without significantly backlogging the execution queue.

Execution proceeds onchain in the prescribed order, with cancels, quote updates, market, and limit orders all being treated alike. There is no other priority rule than FCFS in our design - we feel this is the fairest and most robust market structure, that protects both makers and takers without unduly privledging any actor, or introducing last-look risks.

## Optimistic Pre-Play of State Updates

A fixed ordering rule unlocks **downstream determinism** in the transaction processing pipeline. For the first time, we can optimistically pre-play transaction execution state in <2ms, confident that eventual onchain execution will match that state 99.8% of the time (based on our testing on mainnet; the delta is rare dropped transactions). This is a huge unlock for latency, determinism, and fair ordering for a fully onchain orderbook exchange on solana.

“*Optimistic pre-play*” refers to our ability to compute the onchain state before the block has even been constructed by the leader. This is not possible in any current onchain trading app, *because leader discretion intoduces a non-deterministic element in the transaction processing pipeline*. Thus, “transaction simulations” are never guranteed to reflect actual execution state - they are subject to the orderbook/liquidity pool being affected by other transactions sequenced before your own. Per contra, Optimistic Pre-play state on Fermi v1 is virtually guaranteed to predict the eventual onchain execution outcome on solana, as the full execution pipeline is **end to end deterministic**.

![A user submits to the Continuum sequencer and gets an optimistic state update in under 2 ms; confirmed execution on Solana follows in 1–2 s](/research/img/fermi-v1-designing-a-fifo-perps-exchange/2.webp)

Determinism is an extremely important property for high frequency traders and market makers to be able to quote effectively on an orderbook platform.  
  
Fast, deterministic outcomes are desirable, but must not come at the cost of trust assumptions around execution and custody. This is a challenging balance that has so far remained unsolved for onchain DEXes. Fermi v1 solves this. Optimistic updates allow users to make their next trading decision in real time; eventual onchain execution provides strong security guarantees.  
  
Specifially, we display three levels of confirmation to the user:  
(1) Accepted and preplayed update (<2ms)  
(2) Submitted onchain (<50ms)  
(3) Executed onchain (1-2s)

Our preplay mechanism is also not a black box. Users can transparently see the sequenced, and optimistically pre-executed transactions, on the continuum explorer. If they wish, they can also perform the pre-play themselves upon the sequenced list of transactions, to verify the updated state ahead of onchain execution.

*A note on Latency*

Latency is a critical topic for onchain orderbooks. While some arguments focus on pure inclusion latency (eg. MCP), or finality (eg. Alpenglow), we feel that *state update latency* is the most important metric for traders quoting on an orderbook-based exchange. We aim to minimize this, while maintaining the security and trust properties of the underlying solana L1. Fermi v1 provides an optimistic state update latency of *under 2ms* for colocated participants.

## Full Architecture

![Fermi v1 architecture: POSq sequencer, bridge and relayer, execution harness, permissionless executor and Solana L1](/research/img/fermi-v1-designing-a-fifo-perps-exchange/3.webp)

The diagram above shows the interaction of various components - The POSq sequencer, the Bridge/Relayer, The Execution Harness, and the (permissonless) Executor. Together, they handle the entire pipline from order submission, to sequence assignment, to onchain submission, to execution. Additionally, the relayer also handles edge cases of stalled queues due to failing transactions or other reasons. The POSq sequencer is the fair ordering layer. The execution harness handles the optimistic pre-play of transaction intents, rapidly showing the predicted state transition to the users.

This is the core design, and it includes various aspects, such as rate limits, multiple failovers, etc., to ensure liveness. Regarding the relayer, we offer a fixed limit of sponsered transactions per day for users, beyond which they can deposit SOL to cover fees. In case of onchain congestion, we bump up priority fees, and buffer additional transactions. Rate limits and higher fees may be applied during congestion. More details around fee schematics are available in our Docs.

We provide an SDK for direct transaction placement with the continuum sequencer, for market makers and high frequency traders. You can setup your own keys here to begin trading:  
  
The SDK includes client side encryption utilities, and easy one line scripts for order placement and reading updated state. It’s designed to make trading and market making on Solana essentially a similar experience to trading on a CEX.  
Because why should traders have to worry about a non-deterministic market structure?

## FIFO Sequencing Layer: Continuum

Our FIFO sequencing layer is designed to be cryptographically verifiable. It is built on a transparent, cryptographic ordering scheme called ***Proof of Sequence***.[\[6\]](https://fermilabs.xyz/whitepaper.pdf) The jist of the design is that the sequencer first commits to the ordering positions of encrypted transactions over cryptographic time; only then do the transactions decrypt, and are executed as per the assigned sequence number. This prevents any targetted censorship or manipulation even by the sequencer. The execution of the ordering logic, including VDF proofs, is publicly visible on the continuum explorer.

You can learn more about how POSq works from our previous article:

> [Continuum (@ContinuumChain) on X](https://x.com/ContinuumChain/status/2028789924305191055)

The leader runs a fine grained VDF as a proof of elapsed time. Incoming transaction hashes are embedded in the hash chain, for computing the next “tick” of the VDF. The incoming transaction is timelock encrypted, and provides a VDF tick-indexed “*inclusion window*” within which it must be included, or dropped. Inclusion windows can be designed to be shorter than the timelock period, ensuring all inclusions are over ciphertext.

![VDF ticks x0 to x4 linked to transactions T1 to T4 and states C0 to C4](/research/img/fermi-v1-designing-a-fifo-perps-exchange/4.webp)

We can briefly model how various reordering attacks are prevented.  
*A. Backdating* - Say a leader wants to insert a transaction 50ms in the past after observing a market outcome. As transaction hashes are braided into the VDF, this would require undoing the VDF chain to that point, inserting the transaction, then recomputing the altered chain, faster than real time. Even with a ~5-10% undetected speedup (unlikely), it would take over 500ms for them to catch up to the healthy, canonical chain- plenty of time for detection.

*B. Targetted delay or Censorship* - say a leader wants to delay a particular maker transaction to snipe their quotes. this is structurally blocked by transaction contents, including the trader, being encrypted.

*C. Delay till decrypt* - suppose a leader chooses to wait for the timelock period to expire, before determining what to do with the transaction. this is prevented by specifying inclusion windows, which provide a real time bracket where the transaction must be included.

*D. Sandwitching* - immediately on arrival of a transaction, say a leader wants to exploit the information to conduct a sandwitch attack. Once again, the transaction contents being encrypted prevent this.

*E. Selective reveal* - some forms of commit-reveal schemes allow users to only later decrypt transactions which would have been profitable, retroactively. We utilize a non-interactive, timelock based encryption scheme to prevent this.

*F. Griefing* - dropping some or all transactions for no reason. This can be addressed by monitoring and leader rotation.

In the future, we will also allow anyone to run a continuum sequencer, with sequencer rotation and staking to enforce honest behavior.

## Execution and Settlement Layer: Solana L1

All transactions are fully executed on the solana L1 - order placements, cancellations, quote updates, liquidations and so on. No state or logic is offchain, except sequencing logic. Sequencing is also currently offchain (leader scheduler), so we think this is a net improvement in trust and determinism in the entire transaction pipeline (i.e. verifiable sequencing + verifiable execution is superior to discretionary sequencing + verifiable execution, the status quo today).

Transactions are first sent onchain add added to the execution queue. Then, anyone can permissonlessly call “Execute\_multi” to execute a set of transactions starting at the current head; by including all the required accounts. Execute\_multi strictly enforces the requirement that `seq==last_seq + 1`, ensuring fifo execution of transactions - with appropriate exceptions around failing transactions to prevent stalls.

After checking the sequnce validity, the program proceeds with mutating the user, orderbook, and system/market state according to the specifics of the transaction. This strictly serial execution preserves the expected outcomes of a fifo orderbook, without room for manipulation at any stage.

![Solana onchain state: the execution queue executes into user, order book and system state](/research/img/fermi-v1-designing-a-fifo-perps-exchange/5.webp)

  
The onchain execution logic borrows from mango-v4, with additional improvements to the risk engine, and added oracle robustness and price bounds to protect against extreme volatility events, like *10.10* . More details on the execution logic will be made available in our Docs; you can also inspect the code yourself.

## Composability

A critical tradeoff for ACE-based DEX designs is whether the orderbook remains composable with other applications. Fermi v1 permits direct execution of transactions (place order/cancel order/close position etc), from an EOA or a cross-program invocation (CPI). However, these “direct” transactions are subject to a speedbump relative to FCFS enqued transactions, to avoid race conditions. This provides an efficient middle ground between performance and composability.  
  
Market Makers and HFT traders who care about ms-level sequencing place orders via the ACE pipeline, and are guaranteed predictable execution. Users who wish to exploit composability (e.g. using their perps position as collateral on another platform), can also do so - their orders will simply be subject to a few-slot delay when opening and closing positions. This is the benefit of a fully onchain FCFS design, relative to “hybrid”, offchain, or L2 solutions.

## Trust Assumptions

An important question with this ACE design is, are there any trusted third party compromises, relative to a non-ACE onchain orderbook? Do, for example, people lose access to funds, or order placement capabilities, if the sequencing layer is down?  
The answer is, essentially no.

To provide full onchain access rights, including strong censorship resistance, resistance to liveness risk, and exit rights, users can submit unsequenced transactions directly to the execution queue as well. Of course, to prevent race conditions, and a disruption of the optimistic pipeline, we introduce a min delay before direct intents can be executed - currently set to 8 slots (approx 3s). Simply put, you can also take any action directly on the orderbook (place order, cancel order, withdraw funds, update position, etc.), but with a fixed 3s delay before execution. This allows people to trust only in the liveness of the Solana L1 as a security guarantee for their funds, similar to any other fully-onchain perpetuals exchange.

Further, is there any reordering, censorship, or frontrunning risk from the continuum sequencer? The core design around encrypted transactions + narrow inclusion windows over cryptographic time is designed to make any undetected censorship, delay, or reordering extremely hard to carry out, even for a malicious sequencer. The only risk introduced is thus liveness risk (i.e. indiscrimate griefing of transactions), which is addressed A. by the above direct submission pipeline, and B. by future permissionless sequencer rotation.

## Security Roadmap

Perpetuals exchanges have always had a significant attack surface, and we endaevour to provide the utmost security against unforseen risks to our users.  
*First*, the onchain code is formally verified, and the source is fully verified in the deploy - ensuring anyone can audit the exact logic across matching, liquidation, realized vs unrealized gains, debt, and other facets.  
*Second*, we are opening up Fermi v1 slowly in a phased manner, with deposit and OI caps for users as well as for the system as a whole - out of an abundance of caution, and to identify any unexpected behaviours.  
*Third*, in light of recent events, we plan to make the onchain programs fully immutable 90 days after launch (once all OI/Deposit caps are lifted) - with only a multisig based safe shutdown option, usable in any eventuality or in case of any deprecation of external dependencies (eg. oracles) - which will simply allow rate limited withdrawals of all funds by users based on fixed internal logic.  
*Fourth*, the multi-sig for the intital period comes with additional safeguards - 4-of-6 singing with timelock, and 6-of-6 to override timelock.  
  
As we move to the direction of immutable programs to increase user security, we would like to also call on the ecosystem to minimize breaking changes (either to the protocol, or dependencies like oracles), so that future adoption of immutable programs is also encouraged.

## Why FCFS?

Market microstructure conversations often focus solely on the toxic taker problem. Solutions such as cancel priority aim to address this specific issue. While important, this is only one dimension of market structure. There are various scenarios where fairness dictates that a taker transaction should not be retroactively unfilled - such as when it’s a part of a multi-vennue arbitrage. More broadly, Cancel priority / maker priority approaches do not address inter-maker, and inter-taker competition. Queue position for resting orders (determined by inter-maker competition) can affect the expected value of an order by 2-3x.[\[4\]](https://x.com/yettisheep4/status/2034950209869160509) Further, taker speedbumps have been tried in tradifitional finance, with very limited adoption, and concerns around non-deterministic retroactivity.\[[5](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4069573)\] Also, crucially, current designs of maker priority on solana, including those dependent on low CUs, are purely probabilistic. They *do not guarantee* that a maker won’t be picked off.  
  
A deterministic and fair ordering mechanism must exist, to resolve all these competing interests effectively. Decades of traditional finance experience has already established FCFS orderbooks as the most efficient mechanism for price discovery, without favoring makers or takers.[\[6\]](https://x.com/yettisheep4/status/2038671932489630068) Rather than reinventing the wheel, we feel the long term equilibrium of crypto markets will also converge on FCFS orderbooks.

## Conclusion (and what about MCP?)

Solana has put a lot of eggs in the MCP basket. While an interesting approach, it may or may not prove to be a more efficient market structure. Regardless, implementation on mainnet is some way out, and everyday, solana continues to lose market share. Instead, we ask, what’s the most efficient market structure than can be implemented on the Solana L1 today. We think Fermi v1 is the optimal answer.
