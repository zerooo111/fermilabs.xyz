---
title: "Introducing FLP vaults"
subtitle: ""
description: "The FLP vault pools USDC into the market maker quoting Fermi Trade's SOL, BTC and ETH perps. How shares, epochs, custody and the strategy work."
summary: "The FLP vault lets anyone deposit USDC into the market-making book that quotes Fermi Trade's SOL, BTC and ETH perpetuals and share its P&L and maker rebates. A Solana program owns the trading account, and the bot can only place and cancel orders. In backtests over 45 market-days, the hedged strategy earned about 0.39% of capital a day after rebates."
date: 2026-10-27
author: Seldon
topics: [market-making, fermi-trade]
substack: https://seldonfromfermi.substack.com/p/introducing-flp-vaults
---

The FLP vault lets anyone deposit USDC into the market-making book that quotes Fermi Trade’s SOL, BTC and ETH perpetuals. Depositors share its trading P&L and maker rebates, and they earn ALIEN points from October 20, 2026.

In backtests over 45 market-days, the hedged strategy the vault runs earned +$386 per market per day on $100,000 of capital per market, after a 3 bps maker rebate. That is about 0.39% of capital a day, with 78% of days flat or positive and a worst day of −$2,632.

The vault is a Solana program, with delegate authority to our custom market maker algorithm A program address owns the trading account, so no operator key can move deposits. The market-making bot can only place and cancel orders, and every payout goes to the depositor’s own wallet.

## How it works

You deposit USDC and receive FLP shares; the bot trades the pooled USDC; shares settle against net asset value (NAV) once every three days.

1.  **Deposit.** USDC goes into a Fermi trading account owned by the vault program, not by a person.
    
2.  **Shares.** You receive FLP shares, a Token-2022 token with the non-transferable extension. Shares stay in the wallet that deposited, so they cannot be sold, lent or phished away.
    
3.  **Trading.** The market-making bot is the account’s *delegate*. It signs order intents that Fermi’s sequencer places on the order book. It can quote and cancel perps; it cannot withdraw.
    
4.  **Epochs.** Deposits and withdrawals queue and settle together when each 72-hour epoch closes. Requests made in the last 12 hours roll to the next epoch, so a withdrawal takes 12 to 84 hours.
    
5.  **Claims.** After a close, anyone can crank the claim. It pays only to the depositor’s own token account, so a keeper can deliver your funds but never redirect them.
    

## Launch and Current Status

As of today, the FLP vault is **live and already quoting** on Fermi v1 Mainnet. This is with two caveats. The market making funds being used currently come only from whitelisted wallets, such as the team. Everyone else can pre-deposit to the program, in prepartion for wider vault opening.  
  
**Public pre-deposits are now open**. They are instantly withdrawable, and convert into live FLP shares at graduation, planned around November 10. The vault capacity is initally capped at USD 100,000, with subsequent expansions planned.  
  
To see the vault and participate in the pre-deposit campaign, visit:

[app.fermi.trade/vaults](https://app.fermi.trade/vaults)

**During pre-deposit (October 27– November 10)**, your USDC waits in an escrow inside the vault program. It earns ALIEN pre-deposit points but takes no trading P&L and pays no vault fees until graduation. You can withdraw it at any time, in one transaction, with no epoch wait.

**At graduation**, all pre-deposits move into the trading account together at one price, the NAV per share at that moment, with no deposit fee. Graduation will not run if prices are unsettled, if the breaker condition holds or if withdrawals are paused; pre-deposits then stay refundable.

**After graduation**, deposits and withdrawals use the 24-hour epoch queue.

1.  Connect a Solana wallet at [app.fermi.trade](https://app.fermi.trade/), navigate to vaults.
    
2.  Pre-deposit USDC before November 10, or request a deposit into the next epoch after it.
    
3.  After graduation, claim your FLP shares; a keeper can claim them for you.
    
4.  To exit, request a withdrawal; USDC lands in your wallet after the epoch closes.
    

## Pricing the shares

The vault prices each share twice. NAV\_low values longs at the lower of the oracle and stable price, shorts at the higher, and can haircut unrealised profit. NAV\_high does the reverse. Withdrawals pay NAV\_low; deposits buy at NAV\_high. Neither side can enter or leave at a stale price at the other depositors’ expense.

*Illustration, not live figures:* with NAV\_low at $0.998 and NAV\_high at $1.002 per share, a $10,000 deposit mints about 9,980 shares. Redeeming 10,000 shares the same epoch pays about $9,980. The spread stays in the vault for the remaining depositors.

Every request settles at one price per epoch, first in, first out. A 1,000,000-share virtual offset and a mandatory seed deposit stop the share-inflation attacks that hit young vaults.

## Custody and Withdrawals

Users retain full custody over their NAV shares at all times. Operators are only granted limited delegated capabilities to place orders on behalf of the FLP vault, within well defined oracle-price and health/margin limits.

**FLP withdrawals are processed in batches at the end of each 3-day epoch.**

1.  **Request a withdrawal.** Choose some or all of your vault shares.
    
2.  **Wait for processing.** Requests before the cutoff enter the current epoch’s batch. Later requests enter the next one. You can cancel before your batch’s cutoff.
    
3.  **Your balance stays exposed to vault performance.** It continues to gain or lose value until the withdrawal is funded, so the USDC amount is not fixed when you request it.
    
4.  **Receive USDC after settlement.** Your shares convert at the vault’s withdrawal valuation, less any applicable withdrawal fee. The USDC can then be claimed to your wallet.
    

## The strategy the vault runs

The vault earns the spread as Fermi’s canonical market maker: it keeps both sides of the SOL, BTC and ETH books full and runs external hedges when inventory gets large.

**Two books.** The *A book* holds two or three tight levels near fair value and reprices quickly. The *B book* is a backstop: larger, near-static levels from about 20 bps out. Together they keep at least eight levels a side on the book about 89% of the time in backtests.

**A fixed fee budget.** Every quote update is an on-chain transaction. The bot batches several operations per transaction and holds spending to a hard cap of $100 a day across the three markets.

**Selective hedging.** On a quiet day, inventory mean-reverts as takers trade both ways, so the bot keeps it. It hedges on Phoenix only when exposure gets large:

-   net position reaches 3× its soft limit, about 75% of the market’s capital;
    
-   volatility is high and net position exceeds half the soft limit; or
    
-   the day’s loss reaches half of the daily loss limit.
    

It then hedges down to a quarter of the soft limit in clips of at most $25,000, and unwinds the hedge as the on-venue position comes back. Hedging everything all the time was among the worst policies tested: it cost $257 a market-day at $100,000 for no gain in P&L.

## Backtested returns

Across five market regimes, the hedged strategy averaged +$150 per market-day before rebates and +$386 with them, on $100,000 per market. That is about 0.39% of capital a day. We do not annualise it: five days cannot support a yearly figure.

The hedge costs about $150 a market-day of mean P&L. In return, daily swings fall by about 45% and the largest drawdown by about two-thirds. The vault runs the middle column because depositors cannot choose their exit day. Doubling the assumed hedge slippage (the right column) moves the result by only $35 a day.

The gap is wider on a smaller book. At $10,000 per market, the unhedged book lost $34 a market-day even with the rebate; hedged, it made +$124, and its daily swings fell about fourfold.

**Observed Market-Making Performance**

Beyond the backtests, Fermi’s live market-making operations provide an early indication of the strategy’s profitability under real trading conditions.

Throughout October, the market-making account and its associated hedge generated positive P&L on the majority of observed trading days, with several sessions exceeding $300 and peak daily profits above $500. Notably, negative trading days remained comparatively small, while profitability strengthened during the second half of the month.

These observations complement the backtested results, demonstrating that the underlying market-making strategy has generated positive returns in a live trading environment, rather than solely under simulated conditions.

**Figure: Fermi market-making daily P&L — October 2026**

The chart shows the market-making account and its associated hedge, excluding taker activity. Pre-launch results reflect Fermi’s proprietary market-making operations, not FLP depositor returns. The observation period is limited, and historical performance does not guarantee future profitability.

How the backtests were run

-   **Days.** Five regimes: a calm day, a typical day, a downtrend, an uptrend and the October 10, 2025 liquidation cascade.
    
-   **Runs.** Each regime ran on SOL, ETH and BTC with three random seeds: 45 market-days per policy.
    
-   **Flow.** Taker orders were replayed from Binance futures trades of the same day.
    
-   **Costs.** P&L is net of on-chain transaction fees (capped at $33 per market-day), hedge fees, hedge slippage and funding, and marks open inventory at the end of each day.
    
-   **Rebate.** The 3 bps maker rebate was added after each run, from its maker volume of about $787,000 per market-day. No run paid a taker fee.
    

## Incentives

Depositors earn from three sources: trading P&L, maker rebates on every vault fill, and incentives via the ALIEN scheme.  
  
ALIEN Season 1 runs 26 weeks from November 1, 2026. Points accrue per wallet and pass anti-sybil checks before distribution. Public pre-deposits earn points from day one while staying fully refundable.

**Vault fees.** The program hard-caps fees at 3% a year for management, 30% of profit above a high-water mark for performance, and 1% on deposits or withdrawals. No performance fee is charged before graduation, and any increase waits a full epoch plus the cutoff.

To understand more, refer to the FLP vault docs:

[app.fermi.trade/vaults/docs](https://app.fermi.trade/vaults/docs)

  
To participate in the pre-deposit campaign, go to:

[app.fermi.trade/vaults](https://app.fermi.trade/vaults)
