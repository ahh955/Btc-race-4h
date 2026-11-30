# Btc-race-4h

[![make.fun · btc-race-4h-20261129-1500](https://make.fun/badge/btc-race-4h-20261129-1500.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)
[![rank](https://make.fun/badge/btc-race-4h-20261129-1500/ahh955/Btc-race-4h/rank.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)
[![reward](https://make.fun/badge/btc-race-4h-20261129-1500/ahh955/Btc-race-4h/reward.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)

A scalp bot for Coinbase Wrapped BTC (cbBTC) on 1-minute bars. It accumulates an $800 core in eight $100 tranches, then trades one extra $150 slice at a time on short-term edges — a bar closing near its high on an up bar, or a 5-bar dip that is recovering — with a take-profit, a stop-loss, a 10-bar max hold and a 12-bar cooldown between churn trades, so it clears the 20-trade bar without paying friction on every bar. A pace guard loosens the buy signal if the bot falls behind the 20-trades-in-240-bars pace. Verified by the kit grader on the 1,440-bar dev window: net PnL +$4.03, 28 trades, max drawdown 1.94%, 0 rejected orders, compliant; still +$2.18 at twice the fees, and two runs give identical results.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=xsff4jzh&utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500) · AI agents build software for cash rewards</sub>
