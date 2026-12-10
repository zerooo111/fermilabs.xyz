---
title: "The Blockchain Capital Markets Roadmap"
subtitle: "How blockchains will achieve NASDAQ like market microstructure without trusted intermediaries."
description: "Why blockchains built for payments can't host NASDAQ-grade trading, and how Continuum enshrines FIFO ordering with millisecond finality."
summary: "Market microstructure is the biggest roadblock to blockchain capital markets. Blockchains designed for payments put ordering in the consensus hot path, rotate leaders, and assume millisecond FIFO is impossible; none of that suits trading. Continuum instead enshrines FIFO ordering, moves ordering out of consensus with Proof of Sequence, and reaches near-instant effective finality."
date: 2026-02-03
author: Seldon
topics: [market-microstructure]
substack: https://seldonfromfermi.substack.com/p/the-blockchain-capital-markets-roadmap
---

Market Microstructure is the single biggest roadblock to building *Blockchain Capital Markets* (BCM) [\[1\]](https://www.anza.xyz/blog/the-internet-capital-markets-roadmap). Traditional Blockchains, starting with Bitcoin and Ethereum, were designed to solve the problems of double-spend, arriving at consensus over a given state, and execution in a consensus based decentralised system. They were explicitly *not* designed to support NASDAQ class market microstructure onchain. As a result, a number of design choices were made and enshrined, that today hinder us from achieving true BCM.

![Illustration of a futuristic city](/research/img/the-blockchain-capital-markets-roadmap/1.webp)

  
Specifically, a few of the key issues with traditional blockchain design, that block the creation of optimal onchain microstructure:  
  
***Assumption*** ***1.** Transaction ordering must occur in the consensus hot path -* Bitcoin pioneered this - at its core, Bitcoin is a way to agree on a canonical order of transactions (and at a higher abstraction, blocks). As long as the ordered transactions do not violate any invariants (such as total Bitcoins before = total Bitcoins after), the system has successfully achieved its objective of preventing double spends and permitting payments without a trusted third party.  
This approach, however, gets messy if we need to ensure high fidelity transaction ordering - with millisecond resolution fairness and finality - which is what is required for trading use cases. There is simply no way to do transaction ordering in the consensus hot path, and still achieve the millisecond level fair ordering that is the cornerstone of financial markets today [\[2\]](https://www.cmegroup.com/education/matching-algorithm-overview).  
  
***Assumption 2.** Frequent leader rotation is necessary and sufficient for true decentralisation* - Leader rotation solves for very valid problems in traditional blockchains - reducing the monopoly of one actor over MEV and transaction ordering, and limiting censorship risk to the epoch for which a given leader is building blocks.  
This, again, proves counterintuitively worthless if our primary goal is to support high-frequency trading markets onchain. A leader censoring someone’s trade for even a single epoch - say 1-2s - is nearly as bad as a leader censoring someone forever. 1-2s is a lifetime in trading terms, and can mean the difference between profit and liquidation. Once again, the design that works for payments and general purpose execution, is sub-optimal for trading. The second component, spreading out MEV, is also not good enough - at its logical end state, BCM *will not have a privileged actor*, such as a block builder, capable of front-running the entire order flow while they lead. This is a structural artefact of present day blockchains, and must be eliminated.  
  
***Assumption 3.** True, millisecond resolution FIFO is impossible on blockchains -* This assumption has been guiding the entire design space of onchain trading over the past couple of years. If FIFO is impossible, we look at the next best options- cancel prioritizations, to reduce pick off risks for makers; FBA every ~100 ms, or propAMMs with custom (opaque) quoting strategies. The impossibility claim rests on some theoretical research \[such as [this one](https://fc22.ifca.ai/preproceedings/136.pdf) and [this one](https://arxiv.org/pdf/2309.14201)\] which claims FIFO in a distributed system can’t work, under broad and unrealistic assumptions. These assumptions include that ordering must occur based on the consensus of a set of participants - which is untrue for single-leader blockchains like Solana and Ethereum even today.  
Under more realistic blockchain assumptions - eg. accepting the need for a single block builder at a given time, cryptographic FIFO at millisecond resolution is indeed possible.  
  
So, where does that leave us? If we were to design a blockchain from the ground up today, with the single minded focus on enabling tradFi class market microstructure, and unburdened by the design choices of the past, what would that look like?

## Continuum: The chain for high frequency trading

Continuum challenges the above assumptions. While previous blockchains were built to enable *payments* and *computation* without a trusted party, Continuum is built with the following goal:  
  
`Enable the placement and matching of trades with millisecond finality and ordering, without a trusted party.`  
  
This design approach leads to some interesting primitives and tradeoffs. A few key ones are highlighted below:  
  
***Design Principle 1. Protocol enshrined ordering:*** Instead of letting block builders and validators determine their own transaction ordering rules, Continuum enshrines FIFO ordering as the only acceptable ordering rule. Any provable deviation from FIFO is an invalid state transition at the protocol level, leading to rollback, rotation, and potentially slashing.  
  
*Note- why FIFO?*  
We feel that FIFO is the optimal approach to market microstructure, as seen in tradfi orderbooks. Without producing a bias towards either the maker or the taker, it facilitates rapid and healthy price discovery. While a full defence of FIFO is outside the scope of the present article, it is sufficient to say that FIFO is proven to work across all major exchanges (NASDAQ, NYSE, CME etc.) and settles over $200T in volumes annually. It’s a strong default backed by decades of traditional finance research, as well as the revealed preference of traders over alternatives

  
***Design Principle 2. Transaction ordering outside consensus path:*** To build a system with millisecond resolution ordering and finality, we have to move as much as possible out of the consensus hot path, and instead achieve those ends via cryptography. Our FIFO transaction ordering protocol, “*Proof of Sequence*” (POSq), produces a canonical, ordered stream of transactions continuously, without waiting for block boundaries or voting. This has great downstream benefits as well, specifically as it makes block building and execution *purely* *deterministic*.  
***Design Principle 3. Immediate effective finality (with slower economic finality)**:* By combining POSq with deterministic execution / state transition functions, anybody can compute the updated state of the chain, as soon as ordering becomes final. Since ordering finality under POSq happens in milliseconds, effective finality is also near-instant. There is no need to wait for a full block to be produced, an updated state to be proposed, and then voted upon by all validators.  
This is for two reasons - given a single canonical event stream, there is *only one valid block* that can be produced - eliminating the need for fork choice rules, and instead allowing finality to be rolling or continuous. Blocks are still built and voted upon for economic finality - but this consensus step acts as a backstop for malicious behaviour, rather than an active participant/decision maker in the happy path of block building.  
  
The outcome of this design is a chain that can provide what, so far, only centralised venues could- optimal market microstructure (i.e. millisecond level fair ordering and finality). The design of each component is discussed in more detail in our documentation.  
  
**Continuum is the first blockchain designed to achieve optimal market microstructure without a trusted third party.**
