---
title: "CLOBs vs PropAMMs"
subtitle: ""
description: "SIMD-0553 would make quoting on Solana's onchain order books 5–20x more expensive. Why CLOBs, not PropAMMs, should stay at the core."
summary: "Solana's proposed SIMD-0553 resource fees would raise a CLOB market maker's quoting costs from about 0.2 SOL to 4.9–26.5 SOL per day per market, while PropAMM updates get cheaper. The article argues PropAMMs depend on oracle prices, offer non-firm liquidity and are unproven for perps, whereas CLOBs give firm quotes and real price discovery, and that the proposal should wait until its market-structure effects are modelled."
date: 2026-11-10
author: Seldon
topics: [market-microstructure]
substack: https://seldonfromfermi.substack.com/p/clobs-vs-propamms
---

> [Seldon ⚛️ (@yettisheep4) on X](https://x.com/yettisheep4/status/2087336753770512868?a=fB3fmMf6muUWHxbrjWQ&s=20)

![Cartoon of a road splitting in two at a signpost](/research/img/clobs-vs-propamms/1.webp)

**CLOBs vs PropAMMs: Which way, Solana?**

[SIMD-0553](https://github.com/solana-foundation/solana-improvement-documents/pull/553) has brought this debate to a head. The resource fees proposed stand to make updating quotes on fully onchain CLOBs 5-20x+ more expensive for makers. Meantime, updating quotes on PropAMMs stands to get cheaper. So in effect, this is not a neutral fee proposal, but is enshrining a specific market structure on Solana. My question - is this really what we want?

## The impact of the proposal

In his [original analysis](https://github.com/solana-foundation/solana-improvement-documents/discussions/547), [@cavemanloverboy](https://x.com/@cavemanloverboy) only considered dflow, zeroFi, OKX, and pumpfun, before drawing the conclusion that makers who quote frequently dont suffer, while takers who get fee hikes dont mind. This analysis breaks apart when we add Openbook, Manifest, Phoenix, as well as Mango and Drift (representative of what CLOB perps look like):

These numbers are not pretty. At a 0.5x multiplier the economics of quoting on such venues is severely affected. At a conservative 2 second update frequency, the fee schedule implies ~**4.9–26.5 SOL per day, per maker and per market** in fees, This is in contrast with **~0.2 SOL** per day for the same on Openbook today.  
  
Resource mispricing is a valid concern, but this specific proposal aims to solve it by destroying one of the core usecases of Solana- fully onchain CLOBs.  
  
I will be posting a separate comment on the proposal more focused on the fee dynamics, optimizations, and alternatives. More broadly however, the philosophy behind the proposal seems to be “*CLOBs are inefficient, PropAMMs are the replacement.*“ I want to contest that here - and address the broad pros and cons of the two designs overall.

![Post on X by @cavemanloverboy arguing that prop AMMs are the only way to scale to 1M TPS](/research/img/clobs-vs-propamms/2.webp "Cavey’s view - the endgame is propAMMs exclusively")

## The Economics

[@MaxResnick](https://x.com/@MaxResnick) correctly identifies the basic economics at play here - adjusting fees changes demand. We cannot simply multiply current daily CU consumption with the fee to get estimated revenue - the fee changes which actions are economical to take.  
  
“*Several blockchains recently raised their fees with the explicit goal of increasing revenue; however, revenue is price times quantity. A higher fee raises revenue on transactions that remain, but it also causes some transactions to go away.*“[\[1\]](https://x.com/MaxResnick/status/2084375427959677186?s=20)

![Two demand-curve charts: revenue is price times quantity, and some revenue targets are impossible](/research/img/clobs-vs-propamms/3.webp "Max’s economics for dummies")

The worry here is that entire classes of valuable actions, such as quoting on a onchain CLOB, become negative EV after this update. This is a big deal. It closes a bunch of path dependent ways that solana could get to huge fees in the future:

1.  **Low cost inclusion + high volume of orderbook quote updates** - if CLOBs remain the primary venue of price discovery, Solana could miss out on that entire market moving onchain - and with it, a huge amount of base fees for all quote updates on an orderbook CLOB.
    
2.  **Trading volume based fees** - if like today, CLOBs remain the most dominant primitive facilitating trading by volume; by making CLOBs uneconomical, solana misses out on a massive amount of monetizable orderflow.
    

Even increasing the cost of quote updates by 2x-5x, leads to material worsening of downstream outcomes we care about. Spreads, available depth, and number of liquid markets are all adversely affected.  
  
Further, pure resource based fees risk further misaligning the chain from the applications built on it. MEV and related extraction already does this, resourcce fees make it worse - a new CLOB bootstrapping liquidity must have frequently updated quotes so that their users see fresh liquidity all the time. Resource fees make it harder for a CLOB to give its users what they want, and more expensive to go from 0 to 1.  
  
It’s almost a *regressive tax* that punishes innovation in new liquidity primitives/bootstrapping liquidity, while benefiting incumbents who have enough fees from traded volumes to eat the additional fees.

## The History

Solana began with a promise of Onchain NASDAQ.[\[2\]](https://www.anza.xyz/blog/the-path-to-decentralized-nasdaq) It was the first to demonstrate fully onchain orderbooks were possible at scale - we’ll look back on Serum, Openbook, Phoenix as a new class of primitives on par with Uniswap. Indeed, the initial fee model was developed in part to make quoting on onchain CLOBs cheap enough to be economic.  
  
Solana has spent six years increasing bandwidth and reducing latency so more of finance can move into a shared, permissionless state machine. It should not use tokenomics to eliminate one of the most exciting usecases of this state machine.  
  
it would be a landmark desicion if solana decides to move away from this vision of an onchain CLOB, by making it dramatically more expensive to run one onchain. If this is the direction we’re taking, we should acknowledge that we’re okay with onchain CLOBs being collateral damage.

## The Market Structure

Getting to the meat of the debate, which is the better market microstructure? More importantly, are they perfect substitutes for each other?  
  
It’s fairly uncontested that PropAMMs have improved pricing on a number of spot pairs on Solana. This comes at the cost of lack of transparency, debates around quote-spoofing, and a structural inability to participate in price formation/discovery.  
  
There is significant literature and analysis on this topic in TradFi markets. While propAMMs are not perfectly analogous to RFQ-style systems, the variables at play are similar:

![Taxonomy of trading platforms by pre-trade anonymity and last look: primary CLOBs, secondary ECNs, and multi- and single-dealer platforms](/research/img/clobs-vs-propamms/4.webp "A stylized taxonomy of electronic trading mechanisms in the dimensions of pre-trade anonymity and the ability to use last look. CLOB = central limit order book; ECN = electronic communication network; MDP = multi-dealer platform; SDP = single-dealer platform; RFQ = request for quote; RFS = request for stream.")

A CLOB represents a fully anonymized system with firm liquidity - anyone with any trade size can immediately match and execute a quote on a CLOB. RFQ systems are the opposite end- they decide at what price to fill, given full transparentcy on the trade, the trader, and the context. PropAMMs lie somewhere in between, representing partial knowledge, and no “firm” liquidity (they are allowed to update offered price at execution time). [\[3\]](https://www.bis.org/publ/work1094.pdf)

  
Transparency on executable depth and price leads to more informational efficiency and market quality, based on studies in NYSE.[\[4\]](https://onlinelibrary.wiley.com/doi/10.1111/j.1540-6261.2005.00746.x)

A higher volume of quote update traffic on CLOBs also corresponded with lower median price impact of trades, and better price efficiency overall.

## The PropAMM-maxi argument

PropAMMs arose as a response to Solana scheduler constraints. In the absence of an enshrined ordering or maker priority rule, they leveraged the fact that most schedulers *de-facto* prioritize/order transactions by priority fee/CU. A low CU quote update, thus, is more likely to land earlier in the block, all else being equal.  
  
Today, PropAMMs are essentially a mechanism to bring oracle prices onchain, quickly and cheaply. Its easy to see how this cannot replace CLOBs, which allow for price discovery without oracles.  
  
Unless we see price discovery living permantly offchain, propAMMs as they exist today cannot be the endgame of onchain trading.  
  
The more interesting debate is the position that propAMMs will one day become self contained quoting algorithms, without needing oracles. [@kylesamani](https://x.com/@kylesamani) and [@jump\_](https://x.com/@jump_) put together one of the more coherent arguments in favour of PropAMM maxi-ness: The position that propAMMs can ~fully replace other dominant market structures onchain [\[5\]](https://kylesamani.com/posts/prop-am-ms-the-future-of-market-microstructure/) [\[6\]](https://jumpcrypto.com/resources/propamms-and-the-next-chapter-of-permissionless-market-structure)  
These arguments focus on multiple propAMM curves competing to form a de-facto orderbook via aggregation. However, present designs don’t offer firm (non-revokable) quoting, without incorporating margin and inventory checks within a quote update. Solana account limits further restrict how many “curves” can be aggregated by an onchain matching engine.  
  
Moreover, FX markets already ran this experiment. Aggregated last-look dealer streams produced a similar structure, and the outcome was “*mirage*“ liquidity, and rejections clustered in volatile moments when takers cared most about fills.[\[7\]](https://www.bis.org/publ/mktc10.htm)

This also led to the FX Global Code recommending restrictions last-look practices, and disclosures around rejections. [\[8\]](https://www.globalfxc.org/press-releases/press-p210818/)

  
The following further concerns remain with this argument:

1.  **Exogenous Price** - Current designs of PropAMMs all rely on an exogenous reference price, which is sent onchain via oracle updates. This means it is structurally difficult for a propAMM to support intrinsic price discovery.
    
2.  **Non-firm Liquidity** - Quotes on a propAMM can be updated during execution, or withdrawn; thus they represent *non-firm* liquidity. US equities mandated quote firmness (the SEC’s Firm Quote Rule, then the 1997 Order Handling Rules after Nasdaq dealers were caught backing away), and Nasdaq spreads collapsed roughly 30% after firmness and display obligations were enforced. Non-firm liquidity also enables various forms of last-look, with its well documented problems.[\[9\]](https://researchonline.lse.ac.uk/id/eprint/68811/1/Oomen_Last%20look_2017.pdf)
    
3.  **Selective Quoting**\- [Analysis](https://pineanalytics.substack.com/p/the-largest-dexs-on-solana-dont-want) of propAMM quoting shows that liquidity often evaporates in highly volatile environments.
    
4.  **Execution uncertainty** - While the [Jump](https://jumpcrypto.com/resources/propamms-and-the-next-chapter-of-permissionless-market-structure) and [CorusOne](https://chorus.one/reports-research/market-making-propamms-and-solana-execution-quality-landscape) analysis show great improvements in *executed* trade price on propAMMs, they do not account for all the trades that were dropped, refused, or otherwise rejected (eg. via updated quotes breaching slippage limits).
    

![PropAMM quotes on an aggregator: intra-block price variance of 8.62 bps, seven times the 1.23 bps between blocks](/research/img/clobs-vs-propamms/5.webp "Widely fluctuating quotes - whether spoofing or not, adversely affect execution certainty")

**5\. Unproven for Perps -** while propAMMs are a major part of spot volumes on Solana today, they have not shown meaningful penetration into the perpetuals market yet. Perpetuals is much more compute heavy when it comes to margin, health, and clearinghouse functions, compared to spot. Further, managing internal margin, risk, funding, mark deviance, etc. is a much harder problem than managing spot inventory. While there have been some exploration of propAMM based perps or similar - it remains largely untested.  
  
More broadly, cheap quote updates in propAMM style designs neccsarily come with tradeoffs. It’s worth considering the full design space of onchain trading - under limited gas contrains, AMMs are the dominant design (say on ethereum). One of the defining features of Solana, is that more complex approaches, such as fully onchain CLOBs, are possible and economically feasible.

> The worry then is that the SIMD will push Solana to a more *ethereum-like* design space. Visually (simplified):

![Triangle of onchain quoting trade-offs (cheap updates, firm commitments, expressive quoting) placing passive AMMs, PropAMMs, spline orders, DLMMs and CLOB orders](/research/img/clobs-vs-propamms/6.webp "Simplified representation of design space - area in red priced out by the SIMD")

## The case for the CLOB

There are strong theoretical \[[10](https://onlinelibrary.wiley.com/doi/10.1111/j.1540-6261.1994.tb02450.x)\] and empirical[\[11\]](https://ideas.repec.org/a/bla/jfinan/v60y2005i2p783-815.html) reasons to believe that the CLOB is the uniquely suited for price discovery and market quality goals. *Theoretically*, CLOBs freely and transparently aggregate all buy and sell offers across the market, and represent a solid estimation of liquidity and price intrinsically. *Empirically*, adoption of orderbooks in dealer-dominated markets improved market quality, reduced spreads, and typically became the reference source for all other pricing.  
  
Even in the FX market, which is historically highly fragmented, and has no “canonical” orderbook, inter-dealer CLOBs have become the primary source of price for all other dealings.[\[12\]](https://www.bis.org/publ/work1094.pdf)  
  
A quick note on splines and other optimized quoting representations - they’re compressed approaches and are not *pari passu* with a native CLOB limit order. Firm, discrete, pre-margined orders are expensive to compute; indicative curves with execution time verification are cheap as they don’t have the firmness and expressivity baked in.  
  
A CLOB represents firm quotes with transparent depth - this is the gold standard for a trader looking to evaluate market quality, and represents higher execution certainty.

![Daily FX spot trading volume by venue type, 2013 to 2022](/research/img/clobs-vs-propamms/7.webp "FX market spot volume, by venue type")

**Endogenous Price Discovery:** Via transparent competition for liquidity at publicly stated prices, CLOBs have been the dominant venue for price discovery, across most liquid spot and futures assets for decades.[\[13\]](https://onlinelibrary.wiley.com/doi/10.1111/j.1540-6261.1994.tb02450.x?utm_source=chatgpt.com) CLOBs also exclusively attract the type of quotes necessary for price discovery.[\[14\]](https://x.com/yettisheep4/status/2062931739509657885?s=20)

**Deterministic Execution:** Given the previous book state and a canonical ordered message tape, the resulting fills are determined by the public matching rule. A PropAMM may also execute deterministically against its own state & logic; however that logic is private by design.  
  
**Dominant for** **Perpetuals:** Unlike the diversity of mechanisms at play for spot trading (eg. AMMs like uniswap, raydium, orca; DLMMs like meteora; propAMMs like SolFi and HumidFi), perpetuals DEXes are dominated by CLOBs (Hyperliquid, Lighter, Aster, Pacifica, and so on), with Variational as the main RFQ player. While HL/lighter have speedbumps/maker priority, they do not offer last look *after seeing* the taker transaction, like a propAMM might.  
  
PropAMMs are poorly tested for perpetuals. Thus, excluding CLOBs could mean ***giving up most of the perps market***.

## Conclusion: Goodbye, Onchain NASDAQ?

The success of propAMMs aside, all the biggest trading venues inside and outside crypto - Hyperliquid, Binance, NASDAQ, CME - run orderbooks. Its still the most used trading primitive in the world, by many OOMs. Giving up on it based on narrow spot success of propAMMs would be extremely premature.

> *It could imply that Solana is giving up a huge portion of its future TAM.*

Currently, Solana is the largest general purpose blockchain that can support fully onchain orderbooks. Over ~$800T is traded on orderbooks globally; less than 1% has migrated to blockchains so far. When it does, will it be on Solana, or somewhere else?

SIMD-0553 should not activate until the second-order effects on market structure are modeled, and competing fee designs are compared.
