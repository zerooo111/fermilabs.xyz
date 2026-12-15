---
title: "RWA Perps Execution Quality"
subtitle: "Execution quality, depth and channel firmness in onchain real-world asset perpetuals versus regulated home venues"
description: "At $1 million, onchain RWA perp order books cost 7.5–83x CME in equity indices. A channel-by-channel study of books, RFQ swaps and vaults."
summary: "We rebuilt CME Globex and U.S. equity order books from 1.6 billion market-by-order messages and compared them with onchain RWA perpetual venues. At $1 million, firm onchain books in equity-index products cost 7.5–83 times CME, and in mega-cap stocks they mostly could not fill the order. Crude oil is the exception at 2–11 times CME. Dealer-hedged RFQ swaps quote 3–6 times CME, but those quotes are indicative, subject to last look and position caps, and offered only in market hours."
date: 2026-11-26
author: Fermi Labs
topics: [market-microstructure]
pdf: /research/rwa-perps-execution-quality.pdf
---

This page summarises the paper *Execution Quality, Depth, and Channel Firmness in On-Chain Real-World Asset Perpetuals Versus Regulated Home Venues*. The full paper, with methods, all tables and 61 references, is the [PDF (23 pages)](/research/rwa-perps-execution-quality.pdf).

## The question

Perpetual futures on real-world assets (RWAs) — single equities, equity indices, commodities and currencies — traded about $800 billion in August 2026. We ask whether any onchain venue matches the regulated home market at institutional size: $1 million and above, against CME Globex for index and crude-oil futures and Nasdaq for large technology stocks.

The answer depends on how an order reaches liquidity. Onchain, a $1 million order can sweep a firm central limit order book (CLOB), request a quote from a dealer that may still reject it (RFQ with last look), or trade against an oracle-priced vault. These channels differ in what a displayed price commits the venue to, so the paper keeps them separate and never pools an indicative quote with a book walk.

## Data

- **Home venues:** 1,598,298,606 market-by-order messages in 556 checksum-verified files (1 October–12 November 2026) from CME Globex (ES, NQ, CL), Nasdaq TotalView-ITCH, NYSE Arca, NYSE and Blue Ocean ATS (AAPL, MSFT, NVDA, TSLA), rebuilt into full-depth books on a 60-second grid.
- **Onchain venues:** our own 1 October 2026 captures of trade.xyz (Hyperliquid HIP-3), Lighter and Aster, indicative Variational quotes from November 2026, and dated third-party snapshots from Castle Labs, Alea Research, Hydromancer, Blockworks Intel and 0xArchive, each labelled by date, session and fee basis.

All costs are one-way, in basis points of mid, for $1 million, and before fees unless marked.

## Main result

| Underlying | Home venue, $1M cost | Firm onchain books, × home | RFQ swap (indicative), × home |
| --- | --- | --- | --- |
| Nasdaq-100 | CME NQZ6, 0.12 bps | 8.5–83× | 3.7–3.9× |
| S&P 500 | CME ESZ6, 0.16 bps | 7.5–81× | 4.9–5.9× |
| WTI crude oil | CME CLX6, 1.68–1.69 bps | 2.1–10.9× (October) | 3.3–3.5× |
| NVDA | Nasdaq only, 3.60–3.75 bps | 4.4–49× | — |
| TSLA | Nasdaq only, 8.72–9.22 bps | 5.4–8.6× | — |
| AAPL, MSFT | Nasdaq only, 5.44–11.25 bps | No complete $1M walk | — |

- **Equity indices:** firm onchain books cost 7.5–83 times CME in the seven observations available, five of them above 20 times. The two below 10 times come from one third-party snapshot of trade.xyz, taken before fees and across the U.S. cash close.
- **Mega-cap stocks:** firm books mostly could not fill $1 million. Where they did, they cost 4.4–8.6 times a single-venue Nasdaq walk, a home benchmark that overstates the consolidated cost.
- **Crude oil** is the exception, at 2.1–10.9 times CME in October.
- **RFQ swaps:** Variational's dealer-hedged swaps quote index and crude products at 3.3–5.9 times CME, but those quotes are indicative, pass a last look against risk checks whose thresholds are not published, carry open-interest caps, and are available only while the home market is open.

The evidence supports an order-of-magnitude gap in firm index liquidity, not in every product or channel.

## Why the gap exists

The paper summarises mechanisms from the literature without testing them:

- **Last look:** a dealer that can reject after seeing a request makes fill-only statistics omit the cost of rejections. The paper gives an expression for that expected extra cost; Variational publishes neither the last-look window nor the rejection rate.
- **Cancel priority:** processing cancellations ahead of takers, as Hyperliquid and Lighter do, shields makers from latency races, but displayed depth can be withdrawn before a taker arrives. HyperCore-wide logs show about 99 cancels per fill.
- **Collateral and maker capacity:** if each resting order is collateralised within an isolated market, a maker's capital spreads thin across markets. Depth on trade.xyz concentrates in a few markets and a few maker wallets.
- **Order slicing:** slicing helps only if the book refills between child orders. Replenishment is documented for CME but has not been measured onchain.

## What is not yet measured

The onchain book sample is one day (1 October 2026), all Variational figures are indicative, and equity home walks are single-venue. Firm RFQ fills, rejection rates, book replenishment after large trades and the order size at which the gap reaches tenfold remain open. The paper specifies a pre-registered 20-trading-day capture to measure them.

**Disclosure:** the authors are affiliated with Fermi Labs, which develops [Fermi Trade](https://fermi.trade), an onchain perpetual futures exchange that competes with the venues studied.

[Read the full paper (PDF)](/research/rwa-perps-execution-quality.pdf)
