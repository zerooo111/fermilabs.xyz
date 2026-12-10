---
title: "Latency in Decentralized Systems"
subtitle: ""
description: "A decentralized exchange can match centralized latency when ordering is deterministic and forward in time. Four case studies show why."
summary: "Latency to finality is rarely what matters to traders; state update latency, how soon you can be sure of a transaction's outcome, is. Case studies of non-contending transactions, Hyperliquid, Constellation and Fermi show that a decentralized system is as fast as a centralized one when transactions follow a deterministic, forward-in-time ordering rule such as first come, first served."
date: 2026-10-17
author: Seldon
topics: [market-microstructure, verifiable-sequencing]
substack: https://seldonfromfermi.substack.com/p/latency-in-decentralized-systems
---

With excitement around Alpenglow, and later Constillation growing, figured it would be a good time to delineate what measures of latency mean, and how they can be optimized.  
  
“*A decentralized system is always slower than a centralized system.*“ This apparent truism has guided a lot of blockchain exchange design for the past 6+ years. Essentially, you’re either centralized but fast; or fully onchain but slow.  
  
I intend to show there is much less truth in that statement than initally seems; and that you can in fact have it all - decentralized execution, and CEX grade latency. It comes down to *determinism*.

![Post on X by @toly: finality is really only important at the cash register](/research/img/latency-in-decentralized-systems/1.webp)

If we measure solely latency to finality, that is indeed bound to be slower for a globally distributed system, due to voting overhead. However, latency to finality is [hardly the relevant metric](https://x.com/toly/status/2088033966599356698?s=20) for most economically useful questions. Instead, *state update latency*, or the latency with which a user can be “**sure**“ of the eventual executed outcome of their transaction, is usually the most relevant metric.  
  
Interestingly, some measures of state update latency increase under Constillation, while others reduce. It depends on the relation between inclusion and the eventual execution rule for that particular transaction.  
  
I use the word “sure” as shorthand for *state update latency* throughout the rest of this essay, the exact type of finality it describes is explained in the footnote.

## Case-study 1: Non-contending transactions

Consider a simplified case of a permissionless blockchain with N validators, and only 1 user. If the user is serially submitting transactions; with greater than 1 block time gaps; the user trivally can be **sure** of the transaction outcome the moment the leader sees and acknoledges the transaction. Even if the leader subsequently drops it, the user can keep resubmitting till it is included. Thus, in this trivial case, state update latency << economic finality time.  
  
More generally, eventual outcome of any set of non-contending transaction depends only on the user (assuming the full validator set isnt censoring - a standard assumption of all blockchains). Thus, stuff like your ability to send 1000 SOL from a wallet with >1000 SOL depends only on you; and you can be “sure” of the state update the moment you send the transaction (even if it needs to be re-send due to fees, etc).

> We can thus redefine: “*A decentralized system is only slower than a centralized system for contentious state.*“ But that still isn’t narrow enough; our next case study shows us why.

## Case study 2: Hyperliquid

More broadly, suppose a blockchain follows enshrined ordering rules - say, cancels before taker orders. Then, a maker with the last block state, who submits a cancel, can be instantly “sure” of the outcome of that transaction, even before the block has been built. That is because competing transactions (i.e. takes) will necessarily be sequenced after the fact, due to the protocol enshrined ordering rule.  
  
This however is not true of all transactions under such priority rules. A maker placing a new quote, doen’t know his position in the price-time queue until the block is built. A taker submiting an IOC order, doesn’t know of the fill till the block is completed. In each case, no absolute rule applies to inter-maker, or inter-taker competition, meaning that users have to wait for consensus to know the final ordering.  
  
We’ve now evolved the definition to the following:

> “A decentralized system is slower on contentious state, than a centralized system, for transactions where no enshrined ordering rule applied.”

## Case study 3: Constillation

This is a more interesting study, as MCP is designed to reduce inclusion latency and CR, whereas the final state update latency for a specific transaction depends on the ordering rule it is combined with.

For example, lets say a particular application uses Maker priority, within 1 cycle (the ~50ms economic tick). Suppose also, that virtually all orders reach a proposer within the 50ms cycle in all cases (this is a major assumption, network latency might be higer, landing you in a later cycle), and are also required to be included by the leader per the attestation threshold.

Under these assumptions, a pslice crossing the attestation threshold also guarantees the state update for a cancel or quote update - since contending take orders are always ordered later within a cycle. Thus, in a way state update latency has been reduced for the maker. Per contra, a taker whose transaction has been attested in this model does not get a fast state update - because his state depends on all transactions recieved by other proposers, and the final ordering after the merge rule is applied. In many cases, this can translate to equal or worse state update latency, than solana’s current single leader model.

Coming back to the assumptions themselves - they are fairly weak - a transaction recieved by a proposer in tokyo will probably not reach the attester quorum within the 50ms cycle if the attesters are concentrated in frankfurt; as the median latency is ~70ms between the two cities. Thus, the maker still suffers the same uncertainty - if a taker from somewhere else lands a take in the previous cycle, his cancel may be infructuous - he must wait for the previous cycle’s batch to complete and propogate, to achieve certainty. Thus we have not really lowered state update latency in this scenario, merely provided a degree of additional censorship resistance to the maker.

For another example, lets consider the most commonly proposed ordering rule - fixed batch ordering (FBO), which essentially means within a cycle, orders recieved are ordered strictly in decending order of bid:

```
priorityFees/CU_requested
```

This is a specific, deterministic ordering rule (and one that is informally followed by many schedulers even today). However, it’s not forward in time, and further, it depends on transactions recieved by other leaders. The outcome is that while inclusion latency may be reduced by edge leaders ackoledgement, state update latency stays the same or increases - as the state update is dependant entirely on other, unobserved transactions.  
  
It is an open question how relevant reduced inclusion latency is, if it does not come with a reduction in state update latency. My view is that simply knowing that your transaction will be included, but not knowing where in the queue or the economic result of the transaction, carries limited value.

## Case Study 4: Fermi

At this point, the next logical step is to show, that if the ordering and inclusion rules are fully deterministic, a decentralized system need not be slower than a centralzied one in terms of *state update latency*.  
  
One design is pure first-come, first-serve enshrined ordering. If this ordering rule is enforced onchain (either via timestamps or sequence numbers), then ordering becomes fully deterministic - and users can become “sure” of their state update on the initial ack - which serves as both a guarantee of ordering, and a provable commitment to inclusion.

![Post on X by @toly: finality doesn't matter if the validators aren't adversarial](/research/img/latency-in-decentralized-systems/2.webp)

[This](https://x.com/toly/status/2070683586978611264?s=20) is close, but untrue. Even if validators are adversarial, being asked to commit to an ordering, and then facing protocol enforced consequences (Eg. slashing) upon proven maliciousness, is also sufficient to make their inital ack. carry weight. It is, after all, how we build byzantine fault tolerant systems. The updated definition therefore becomes:

> “A decentralized system is slower on contentious state, than a centralized system, if transactions follow a non deterministic ordering or inclusion rule after inital acknowledgement.”

A final detail - not all deterministic ordering rules are created equal regarding latency. A strictly forward-in-time ordering rule, like FCFS, allows instant state updates upon reciept, as the state does not depend on anything that happens after the fact. Contrast this with alternative rules, such as Frequent Batch Auctions, Market priority, or priority fee ordering - where subsequent transactions can in fact jump ahead of prior transactions in the right conditions.  
  
Thus, deterministic but not forward in time rules still produce delays in state update latency. The conclusion:

> “A decentralized system is as fast as a centralized system, if transactions follow a deterministic, forward-in-time ordering or inclusion rule after inital acknowledgement.”
