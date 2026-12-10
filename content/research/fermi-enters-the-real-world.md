---
title: "Fermi enters the Real World"
subtitle: "Fermi Trade’s RWA roadmap"
description: "Onchain RWA perps cost 5–20x more to execute than their home venues. Fermi's RWA roadmap and Promised Liquidity, a shared-collateral order book."
summary: "Trading real-world assets in size onchain costs 5–20x more than on their home venues: CME holds $19M within 2 bps of mid on WTI, while each onchain book holds under $0.4M. Fermi is refocusing its listings on RWA perps, starting with NVDA, ANT, SK hynix, SPCX, GOOGL and AAPL, and launches Promised Liquidity in January 2027 so market makers can quote many books from one collateral pool, with no last look."
date: 2026-12-08
author: Seldon
topics: [market-microstructure, fermi-trade]
substack: https://seldonfromfermi.substack.com/p/fermi-enters-the-real-world
---

> Real-world asset (RWA) perps remain unsolved. By “solved,” we mean trading any global equity, commodity, FX pair, or index onchain with realized execution comparable to its home venue (CME, NYSE, JPX). Today we are nowhere close: executing RWAs in size onchain is **5–20x+ more expensive** than on primary venues.[\[1\]](https://x.com/FermiLabs/status/2125956036398088390?a=rxPOoiwqbpQl5H5wcaY&s=20)
> 
> Fermi is updating its listing roadmap to focus primarily on RWA perpetuals, starting with six new equity and macro listings this week: **NVDA , ANT, SK hynix, SPCX, GOOGL, AAPL**.
> 
> To close the execution gap, we are pairing Fermi’s deterministic FCFS matching engine with a new order-book primitive: **Promised Liquidity**. It combines the firm commitments and transparent price discovery of a CLOB with the cross-market capital efficiency of an RFQ—allowing market makers to quote institutional depth across hundreds of global markets from a single collateral pool.
> 
> Below, we break down why today’s onchain RWA designs hit a wall, and how Promised Liquidity fixes it. If you just want to trade, head straight to **[app.fermi.trade](https://app.fermi.trade/)**.

## I. The state of onchain RWA perps today

RWA perps traded about $105 billion in January and just under $800 billion in August, across centralised and onchain venues ([CMC Research](https://coinmarketcap.com/events/rwa-perpetuals-state-of-the-market-august-2026/)). However, it still represents about 0.3% of the volume traded on the CME in the same period.

![Monthly RWA perp volume in 2026, rising from $105B in January to $800B in August](/research/img/fermi-enters-the-real-world/1.webp)

TradeXYZ on Hyperliquid runs a public order book. Lighter runs an order book with an optional RFQ leg. Variational is a single-dealer RFQ venue, with a perp and a newer swap.  
  
We take one asset and follow it across venues: WTI crude oil. It has a single deep home market that trades nearly around the clock on weekdays, it is the fourth most traded RWA perp of the year, and all three leading onchain designs list it.

![Estimated oil slippage by order size: Hyperliquid xyz:CL reaches 15.4 bps at $1M against 0.79 bps on CME WTI futures](/research/img/fermi-enters-the-real-world/2.webp)

CME’s WTI futures trade about 849,000 contracts a day, roughly $73 billion. TradeXYZ, which has almost all of the onchain flow, traded $6.45 billion in the last 30 days, about $215 million a day, or 0.3% of the home market. Lighter did $447 million and Variational $644 million across its two products. The median trade on CME is $90,450. On the perp it is $543. The onchain market today is real, liquid at retail size, and three orders of magnitude smaller than the market it tracks.  

![Round-trip cost at $100k and $1M for WTI on CME, TradeXYZ, Lighter and Variational](/research/img/fermi-enters-the-real-world/3.webp)

The contrast is even starker when we measure depth: CME holds **$19 million within 2 bps** of mid, and each onchain book holds under $0.4 million. Variational’s perp gives no quote at $1 million, and its swap quotes 5.5 bps, the best onchain number at that size.

## II. The problem with RFQs

To avoid the liquidity fragmentation that comes with listing dozens of markets, much of the industry has turned to Request-for-Quote (RFQ) systems. Rather than locking capital in resting limit orders on sparsely traded books, RFQs let makers show liquidity on demand only when a trader asks for a quote on a specific asset.

That solves the maker’s idle-capital problem, but introduces two structural costs for takers: **Last Look** and **off-hours price opacity**.

**Last Look and fill-only statistics.** An RFQ price is an indicative quote followed by a final check by the maker. Allowing the maker to decide whether to fill *after* observing the taker’s demand creates a sharp informational asymmetry: orders are rejected disproportionately when interim price moves favor the taker ([Oomen, 2017](https://researchonline.lse.ac.uk/id/eprint/68811/1/Oomen_Last%20look_2017.pdf)).

![Distribution of price moves under last look: RFQ rejections cluster where the price has moved in the trader's favour](/research/img/fermi-enters-the-real-world/4.webp)

No RFQ venue publishes how often that final check ends in a rejection or a requote. From the outside, we can bound that hidden cost in two ways—short of running the third, definitive test of direct live sampling:

1.  **Break-even rejection rate:** Variational’s oil swap beats the best onchain order book at $1 million by 1.7 bps. A 1-in-10 rejection rate erases that entire edge if the price moves 17 bps before the retry—and WTI’s intraday range on the day we measured was roughly 240 bps.
    
2.  **Realized vs. quoted spread:** Across all its markets, Variational kept 2.35 bps of volume as spread last quarter ([Alea Research](https://alearesearch.substack.com/p/variational-climbs-to-fourth))—several times the 0.35 bps displayed at the top of its oil swap. That gap reflects asset mix plus whatever indicative quotes do not show.
    

The only true measurement is direct sampling: routing small live orders across sessions and logging accepts, rejections, requotes, and post-rejection price moves. Until someone does, published RFQ slippage remains a fill-only lower bound—a point we examined in [CLOBs vs PropAMMs](/research/clobs-vs-propamms/).

**Off-hours price discovery.** RFQs are structurally parasitic on order-book price discovery. During primary market hours, an RFQ dealer simply shades an offset around the home venue’s live book. Once an RWA’s home exchange closes—nights, weekends, and holidays—that reference price disappears. With no transparent, firm bids and asks anchoring the market, RFQ quotes can widen sharply or drift from fair value, leaving takers trading blind.

![Perp order book mid after an earnings release once the home market has closed, against a stale last-close price](/research/img/fermi-enters-the-real-world/5.webp "Pricing once markets close is hard on RFQ")

An always-on order book solves both problems by offering firm, public commitments to buy and sell with no Last Look, continuously aggregating market views into a live reference price, even when primary venues are closed.  
  
For takers, the order book remains the more reliable primitive.  

## III. The problem with orderbooks

Order books face the mirror-image problem: opportunity cost. Bootstrapping separate liquidity across dozens or hundreds of listings, at depth comparable to NYSE or CME requires massive **pre-committed capital**. Every dollar locked behind a resting quote on one book forgoes opportunities across every other market while it sits idle.

Today’s onchain CLOBs, such as Hyperliquid and Lighter, reflect this cost directly. Their liquidity is more predictable than an RFQ’s, without selective Last Look rejections, but takers pay for that reliability through wider spreads and steeper slippage. The tradeoff is intrinsic to pre-funded limit orders: locked capital requires higher expected return per trade to remain positive-EV.

That dynamic creates a vicious cycle. Market makers rationally concentrate quotes in the few markets that already attract heavy taker flow, leaving newer or quieter listings with thin books that further discourage takers.

The cycle is visible even in the deepest onchain RWA order books. We measured every live market on TradeXYZ in one pass during US hours on 11 November—122 markets in all.[\[3\]](https://x.com/FermiLabs/status/2125956033466314967)

![Spread against 24-hour volume for 122 TradeXYZ markets: the busiest quote under 1 bp, the long tail about 7 bps](/research/img/fermi-enters-the-real-world/6.webp)

The numbers are stark. Ten markets take two-thirds of the volume and thirty take 93%. The median market holds $95,000 within 10 bps of mid, 79 of the 122 hold under $250,000, and 17 hold nothing at all that close. A $100,000 order costs 2.4 bps in a top-ten market and 21.5 bps in the typical market outside the top thirty—and in a third of those markets, there is not $100,000 in the visible book at any price. Spread and volume move together with a correlation of -0.73. Add up all 122 markets and there is $73 million resting within 10 bps of mid, on a venue with $4 billion of open interest. CME holds $19 million within 2 bps on WTI alone.

This is not a failure of the venue or of its market makers. It is what rational makers do with finite capital. An earlier study of the same books found a single liquidity provider among the top five quoters in 47 of 73 markets ([Hydromancer data, June](https://www.kucoin.com/news/flash/trade-xyz-builds-92-markets-and-98-hip-3-volume-on-hyperliquid-in-8-months)): the same few balance sheets are being stretched across every listing, and each dollar they rest in a quiet market is a dollar missing from a busy one.

## IV. Orderbooks with Promised Liquidity

> **Promised Liquidity** is a new primitive on [@FermiTrade](https://x.com/FermiTrade) designed to bootstrap dozens—and ultimately hundreds—of deep RWA order books without fragmenting market-maker balance sheets.
> 
> Even on cross-margin CLOBs today, resting limit orders reserve collateral per market upfront: a maker with $5M of margin capacity cannot rest $2M of depth across 50 RWA books, even though 50 uncorrelated assets will not all be lifted in the same millisecond. Promised Liquidity verifies available collateral at *matching time*rather than locking it at *order-placement time*, introducing two distinct quote types on Fermi’s books:
> 
> -   **Type A — Firm Quotes:** Fully pre-collateralized orders with dedicated capital reservation, guaranteed to fill if hit.
>     
> -   **Type B — Promissory Quotes:** Orders backed by a claim on a maker’s shared capital pool across markets. Multiple resting quotes draw from the same pool, filling incoming trades in strict FCFS arrival order until the pool’s margin is utilized or replenished.
>     
> 
> Critically, **Promissory Quotes are not Last Look.** Makers have zero discretion to inspect an incoming order and reject it. If collateral is available in the pool at match time, execution is mandatory and deterministic—while Fermi’s FCFS ordering ensures predictable queue resolution and cancellation across markets.
> 
> For market makers, shared pools unlock RFQ-like capital efficiency while acting as a natural **portfolio-level risk cap** against correlated macro sweeps across dozens of listings. For takers, the venue retains everything that makes an order book superior: public price discovery, resting depth, and zero adverse-selection rejections.
> 
> We will publish the full technical specification for Promised Liquidity in our documentation ahead of its **January 2027** mainnet launch.

![A regular order book locks $125,000 per market; with Promised Liquidity every market shows the full $1M from one shared pool](/research/img/fermi-enters-the-real-world/7.webp)

## V. Listing strategy

Fermi’s goal is to bring the world’s leading assets onto one perpetuals exchange, with leverage and a unified cross-margin account. Our long-term target is a core universe of roughly **500 markets** across global equities, indices, commodities, currencies, and interest rates.  
  
We will connect related companies, sector benchmarks, and inputs so traders can express and hedge views across industries and borders. Some directions which we’ve already explored internally, include globally aggregated supply chain indexes - such as **energy (including solar, wind), semiconductor manefacturing, medical devices and IP, automobile, self-driving and EV**, and so on. These include many underrated but essential sectoral companies often left out of broad based indexes that consider only 1-3 stock markets at most.

Our objective is execution comparable to each asset’s home market.

![Table of Fermi's listing direction: about 400 equities, 45 indices, 30 commodities, 15 currencies and 10 interest-rate markets, about 500 in total](/research/img/fermi-enters-the-real-world/8.webp)

Listing is no longer scarce. DefiLlama tracks 753 real-world assets across 3,605 perp markets on about 40 venues ([DefiLlama](https://defillama.com/rwa/perps)), and every one of Robinhood’s ten most-traded stocks this year ([Robinhood data](https://www.pws.io/nvidia-stock-tops-robinhoods-most-traded-list-for-first-four-months-of-2026-heres-the-top-10)) is already listed on 12 to 15 onchain venues.  
  
As discussed above, bringing liquidity and tradfi grade execution to these listed venues is the hard part, and that will be our focus.

Fermi aims to deliver the home venue level execution across assets, as expected from the world exchange.
