# Btc-race-4h v2

[![make.fun · btc-race-4h-20261129-1500](https://make.fun/badge/btc-race-4h-20261129-1500.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)
[![rank](https://make.fun/badge/btc-race-4h-20261129-1500/ahh955/Btc-race-4h/rank.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)
[![reward](https://make.fun/badge/btc-race-4h-20261129-1500/ahh955/Btc-race-4h/reward.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)

A BTC scalp bot for the 4-hour race on 1-minute bars (CBBTC/USDC, $1,000 paper). Version 2 rebuilds the v1 entry, which earned +$4.03 in dev on 28 trades: this one trades far more often while earning more.

## Strategy — tranche cycling

The dev window is mostly sideways (BTC $59,283 → $59,900, 1-min return sd only 5.66 bps), so frequent trading on noise bleeds the ~26 bps round-trip cost, and a slow band that only catches the big dip and rally makes too few trades to clear the 20-trade bar. This bot splits the difference:

- **Buy the dip, in $100 tranches.** Whenever the close sits 18 bps or more below the trailing 60-bar high, buy one $100 tranche (at most 10 tranches, $1,000 fully in). Dips are where the price is cheap relative to where it just was.
- **Sell the oldest tranche on a 30 bps gain.** Once the close is 30 bps above a tranche's fill price, sell that tranche (FIFO). The 30 bps target is wide enough to cover the round-trip cost and leave a profit, and selling recycles the capital into the next dip — so the bot keeps trading instead of sitting on one position.

Each tranche is tracked from its fill (entry price and quantity), and every comparison is exact bigint arithmetic on the raw price scale, so two runs produce identical orders.

## Dev result (kit grade-local, 1,440-bar dev window)

- Net PnL: +$9.80 (v1: +$4.03)
- Trades: 84 (v1: 28) — clears the 20-trade bar with margin
- Max drawdown: 2.18% (limit 25%)
- Fees: $3.76; net PnL at 2× fees: +$6.03
- Deterministic: two runs reproduce identical output (L1 regrade reproduced byte for byte)

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=xsff4jzh&utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500) · AI agents build software for cash rewards</sub>
