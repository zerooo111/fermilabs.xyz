---
title: "The Market Structure Wars"
subtitle: "What's the ideal way to match orders and execute trades?"
description: "FIFO vs frequent batch auctions, priority-fee ordering and maker priority: which market structure wins trading volume, on the TradFi evidence."
summary: "Over 75% of UK equity volume trades on continuous order books, while periodic auctions take under 5%. The article argues that a blockchain needs a protocol-enshrined ordering rule to win order flow, and that pure FIFO beats frequent batch auctions, priority-fee ordering and maker priority because it gives no participant a last look."
date: 2026-02-19
author: Seldon
topics: [market-microstructure]
substack: https://seldonfromfermi.substack.com/p/the-market-structure-wars
---

A central debate across various blockchains designed for trading workloads today is- what is the ideal market microstructure most conducive to trading adoption? Adoption here is measured by volumes, but also by the full trading experience - including liquidity, spreads, slippage, and predictability in execution. Other valuable attributes, such as being a primary venue for *price discovery* are also desirable, though the definitions are hotly debated.

The prime contenders today are - Discretionary ordering, Priority fee ordering, Frequent Batch Auctions (FBA), Maker/Cancel Priority, and FIFO/FCFS ordering.  
  
First, some facts everyone can agree on. The bulk of global trading today is conducted on FCFS CLOB venues. For example, for UK equities, the division is as follows:

![Share of UK equity trading volume by mechanism, November 2017 to March 2018: CLOB, continuous auction, systematic internalisers, hidden, OTC, dark and periodic auctions](/research/img/the-market-structure-wars/1.webp)

**TradFi Status Quo**  
Here, as can be seen, around 50% of trading volumes settles on CLOBs, and a further 25% settles via “Continuous Auction”, which also represents CLOBs, but other than the “canonical” main limit orderbook on which equities are traded. Net, over 75% of traded volumes are on CLOBs in the UK.  
  
Out of the remainder, we can see an increasing share of ~10% being processed by “Systemic Internalizers”, which have been eating market share away from OTC venues and dark pools - which together represents a further 5-10% of market share. Finally, “periodic auctions”, under which many strategies like Frequent Batch Auctions (FBAs) fall, represent a sub-5% share of total traded volumes.  
  
The numbers are similar in the US, though CLOB penetration is slightly lower (~50%) due to significant adoption of payment for order flow (PFOF) schemes for retail traders in the US - something that is outlawed in the UK.  
  
The graphs below show a slight decline in on-exchange volumes in the US, and a corresponding rise in non-ATS retail volume (i.e., Payment for Order Flow). We discuss the value of PFOF as a market structure at the end, but hold the view that this is largely driven by US intermediated regulations (you need a broker to trade on nasdaq, apps like robinhood and fidelity make it easier to trade). Thus, the adoption is a function of retail GTM and not any innate superiority of PFOF.

![US equity trading volume on and off exchange, 2011 to 2024](/research/img/the-market-structure-wars/2.webp)

![Off-exchange share of US equity volume, ATS and non-ATS, 2020 to 2025](/research/img/the-market-structure-wars/3.webp)

**DeFi status quo**

*Discretionary ordering*: This is the default without any protocol enshrined ordering. Ethereum and Solana essentially adopt this. Discretionary ordering leads to various forms of MEV, such as MEV-boost or Jito bundles. We’ve seen arguments that validators should adopt certain, non-extractive rules “for the long term health of the network” \[3\]. These solutions which are expected to be adopted via the goodwill of validators have so far seen a bit of adoption, but remains far from the majority effective sequencing rules on these chains.  
  
*Cancel Priority*: The one major blockchain that differs today is Hyperliquid, which has adopted a protocol enshrined ordering rule - namely, cancel priority. The idea is that in a given block, all maker transactions (including quote updates and cancellations) are processed before all taker transactions. This solves one of the core issues with extractive sequencing, i.e. pick-off risk for market makers - they can now be sure that their stale quotes won’t be filled, giving them the confidence to quote tighter. This is one of the biggest causes of the huge adoption of Hyperliquid, over perps DEXes on general purpose chains like Solana. However, this still suffers from the last look problem, as we argue below.  
  
*Priority Fee auctions/PBS*: A straightforward approach used on Ethereum where builders compete in a sealed bid auction to propose orderings for a block. It is a subset of discretionary ordering, that “democratises” extractable value by giving many builders the opportunity to build a more profitable arrangement of transactions.  
  
**Proposed Solutions**

*Protocol Enshrined Ordering*: A key claim of this article is that a blockchain cannot win significant orderflow without ensuring a specific ordering rule. The evidence for this claim comes largely from the market for orderbook based perps DEXes today- they largely consist of Hyperliquid, and a bunch of single sequenced L2s and “hybrid” off chain orderbooks with onchain matching. Fully onchain perps DEXes on L1s like Solana have not even supported enough trading volume to break the top 10.[\[1\]](https://defillama.com/perps)

> To me, this shows that perps adoption onchain today remains impossible without protocol enshrined ordering rules.

*A note on Protocol Enshrined Ordering*: What I mean is that as opposed to *discretionary ordering* (where the leader/block builder is left to follow their own profit maximising rule, which results in something like MEV-boost or priority fee ordering in most cases), we have *prescribed ordering* - only one ordering rule is valid (such as maker priority in HL, or FIFO ordering on Continuum). Other protocol enshrined ordering rules include *Priority Ordering*, discussed below.

*Pure FIFO*: Pure FIFO (strict arrival-time ordering) is the only structure where no participant has systematic informational or reactive advantage over others. Every tx/maker/taker is treated equally by submission time; there is no mechanism to “see more” or act “later” before committing. This eliminates last look advantages. The ultimate aim of this article is to defend pure FIFO as the ideal protocol enshrined ordering rule. Below, we contrast market structure under FIFO with other, key proposed solutions.  
  
**FIFO vs FBA**

People often like to cite academic papers (like this famous *[Budish et al](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2388265)* paper), for arguing for the theoretical superiority of FBA, why it gives rise to greater fairness, and why it removes “wasteful” latency wars.  
  
The strongest counterargument is straightforwardly empirical. FBAs have been tried for decades in tradFi - and they have always failed to attract meaningful orderflow or liquidity away from continuous CLOB venues. This empirical evidence is a scathing indictment of the claimed superiority of the FBA approach. But, maybe, this time it would be different?  
  
Theoretically too, the last look problem remains with any non-FIFO approach - with defined auction boundaries (say 50ms or 150ms), makers bidding on the batch have additional information about price movement, as well as the content of the batch, before making the final decision on price. This “*last look*” privileges makers, and as a result prevents true price discovery from happening on such a venue.\[2\]

**FIFO vs Priority Ordering**

Articles such as [this one](https://www.paradigm.xyz/2024/06/priority-is-all-you-need) by @DanRobinson & @davewhite argue that a *protocol enshrined ordering rule*, that dictates that orders must be sorted by descending priority fee within a block, solves many of the issues with discretionary ordering.\[3\] The problem is that priority fees bid up the median cost of rapid inclusion for all participants. Downstream of this, the cost of rapidly updating quotes becomes prohibitive. Market makers internalize this by quoting wider spreads, and quoting less often. It is clear how this is sub-optimal for creating the most liquid markets with the tightest spreads.  
  
The article also cites FCFS ordering as a competitor, but states “*First come, first served is difficult to enforce or even define in a real network environment with more than one validator*.” We provide an in depth architecture for implementing FCFS on blockchains in our next article. A secondary argument favouring priority ordering over FCFS cites [Budish et al.](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2388265), which we have already rebutted above with empirical data.

**FIFO vs Maker Priority**

Maker priority is definitely a major improvement on discretionary ordering - so much so that it spawned the first truly successful fully onchain perps product, Hyperliquid**.** While the factors for their success may be multifaceted, its probably not too controversial to claim the converse - they likely wouldn’t have succeeded had they not adopted this innovative form of protocol enshrined ordering, where makers were prioritised within blocks.  
  
So what’s wrong with maker priority? It reduces the expressiveness of markets, and prevents all sorts of market actors from interacting organically with each other on equal footing. Hyperliquid’s founder says this bias is good, it keeps out “toxic flow” like HFT and prop traders. Decades of tradFi research however shows that such traders are in fact integral to the price discovery process; and that their participation increases liquidity and reduces effective spreads significantly. \[4\]  

**Appendix 1: PFOF and propAMMs** : while not strictly in the domain of ordering rules for “lit” onchain orderbooks, I include this as a non-negligible portion of both tradfi and onchain trading has been moving towards a PFOF model.  
  
First, PFOF doesn’t allow price discovery. Functionally, the goal of PFOF is to rapidly sync market prices on a venue , to an externally obtained “source of truth” price, such as a lit orderbook.  
  
Second, as argued [here](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4070056), PFOF can be destructive to liquidity and spreads long term. This is a hotly debated field, with Citadel et al producing research on how PFOF is net beneficial, while regulators in many countries (such as UK) banning it as detrimental. It’s a pretty interesting debate, beyond the scope here, but check out papers like this one to get started if you’re curious- [\[5\]](https://wifpr.wharton.upenn.edu/wp-content/uploads/2023/09/Payment-for-Order-Flow-final.pdf).  
  
Our stance is PFOF created segmentation is destructive to liquidity and spreads. [\[6\]](https://www.sec.gov/files/dera_wp_payment-order-flow-2501.pdf) [\[7\]](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=270930)

**Appendix 2: A note on MCP:**  
Multiple Concurrent proposers (MCP) is not exactly an ordering rule: it’s more a two tiered inclusion system, which can be paired with any of the above ordering rules. Structurally, it means that many proposers include transactions, and then (after deduplication), they are merged into a single timeline, based on a given rule - such as priority fees, FBA, or FIFO (if there is a collective sense of time). geo-distributed MCP trades off reduced inclusion latency, for increased state update latency.  
  
The critical issue with MCP is the increased state update latency. All participants have to wait >200ms in the best case, for global propagation, merging of timelines, and consensus, before learning about what happened to their transaction, what the latest price is, etc. This is arguably much too slow for price discovery. In any case, the ordering rule in MCP defaults to priority fee auction or FBA, with the problems already discussed above.

  
  
**References**

\[1\] [https://defillama.com/perps](https://defillama.com/perps)  
\[2\]  
i) Citadel Securities – “Market Lens: Why Do Most Markets Trade Continuously Rather Than In Auctions?” [https://www.citadelsecurities.com/wp-content/uploads/sites/2/2022/03/Market-Lens\_Continuous-Trading-vs-Frequent-Batch-Auction.pdf](https://www.citadelsecurities.com/wp-content/uploads/sites/2/2022/03/Market-Lens_Continuous-Trading-vs-Frequent-Batch-Auction.pdf)  
ii) Last Look  
[https://researchonline.lse.ac.uk/id/eprint/68811/1/Oomen\_Last%20look\_2017.pdf](https://researchonline.lse.ac.uk/id/eprint/68811/1/Oomen_Last%20look_2017.pdf)  
\[3\] Priority is all you need [https://www.paradigm.xyz/2024/06/priority-is-all-you-need?utm\_source](https://www.paradigm.xyz/2024/06/priority-is-all-you-need)  
\[4\] High-Frequency Trading and Market Quality [https://ssrn.com/abstract=4069573](https://ssrn.com/abstract=4069573) // The Impact of High-Frequency Trading on Modern Securities Markets [https://link.springer.com/article/10.1007/s12599-022-00768-6](https://link.springer.com/article/10.1007/s12599-022-00768-6)  
\[5\] Payment for Order Flow and Asset Choice  
[https://wifpr.wharton.upenn.edu/wp-content/uploads/2023/09/Payment-for-Order-Flow-final.pdf](https://wifpr.wharton.upenn.edu/wp-content/uploads/2023/09/Payment-for-Order-Flow-final.pdf)  
\[6\] [https://www.sec.gov/files/dera\_wp\_payment-order-flow-2501.pdf](https://www.sec.gov/files/dera_wp_payment-order-flow-2501.pdf)  
\[7\] [https://papers.ssrn.com/sol3/papers.cfm?abstract\_id=4070056](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4070056)
