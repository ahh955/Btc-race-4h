// BTC 4h race bot v2 — tranche cycling.
//
// Idea: buy $100 tranches when the price dips below its trailing 60-bar high,
// and sell the oldest tranche once it is up 30 bps from what we paid for it.
// The dip-buying accumulates on weakness; the take-profit sells recycle the
// capital back into the next dip, so the bot trades often (the race wants at
// least 20 trades) while each round trip only fires when the move is wide
// enough to cover the round-trip cost.
//
// All arithmetic is exact bigint on the raw price scale (price_scale 5), so
// two runs produce identical orders. No clock, no randomness, no network,
// no files outside the repository.

import { runBars } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
// Trailing-high window, in bars.
const WINDOW = 60;
// Buy when the close is this far (bps) below the trailing high.
const DIP_BPS = 18n;
// Sell the oldest tranche when the close is this far (bps) above its entry.
const GAIN_BPS = 30n;
// One tranche = $100 (the minimum buy). At most 10 tranches = $1,000 fully in.
const TRANCHE_USDC = 100_000_000n; // quote units, USDC has 6 decimals
const MAX_TRANCHES = 10;
const BPS = 10_000n;

interface Tranche {
  entry: bigint; // fill price of the buy, raw price-scale units
  qty: bigint; // CBBTC quantity, raw qty-scale units
}

const closes: bigint[] = [];
const tranches: Tranche[] = [];
let seq = 0;

function nextId(prefix: string): string {
  seq += 1;
  return `${prefix}${seq}`;
}

await runBars({
  onBatch(state, batch) {
    const close = state.close(SYMBOL);
    if (close === null) return [];
    closes.push(close);

    // Reconcile the fills of the orders placed on the previous bar. Fills
    // arrive in the order the orders were sent, so a buy fill opens a
    // tranche at its fill price and a sell fill closes the oldest tranches
    // (FIFO). A rejected fill changes nothing.
    for (const fill of batch.fills) {
      if (fill.status !== 'filled') continue;
      if (fill.side === 'buy') {
        tranches.push({ entry: BigInt(fill.price), qty: BigInt(fill.qty) });
      } else {
        let left = BigInt(fill.qty);
        while (left > 0n && tranches.length > 0) {
          const first = tranches[0]!;
          const take = first.qty < left ? first.qty : left;
          first.qty -= take;
          left -= take;
          if (first.qty === 0n) tranches.shift();
        }
      }
    }

    // Trailing high over the last WINDOW closes, including this one.
    const from = closes.length > WINDOW ? closes.length - WINDOW : 0;
    let high = closes[from]!;
    for (let i = from + 1; i < closes.length; i++) {
      if (closes[i]! > high) high = closes[i]!;
    }

    const orders: (
      | { side: 'buy'; symbol: string; notional_quote_units: bigint; max_slippage_bps: number; client_id: string }
      | { side: 'sell'; symbol: string; qty: bigint; max_slippage_bps: number; client_id: string }
    )[] = [];

    // Sell the oldest tranche once it is up GAIN_BPS from its entry price.
    // close * BPS >= entry * (BPS + GAIN_BPS), all exact bigint.
    if (tranches.length > 0) {
      const oldest = tranches[0]!;
      if (oldest.qty > 0n && close * BPS >= oldest.entry * (BPS + GAIN_BPS)) {
        orders.push({
          side: 'sell',
          symbol: SYMBOL,
          qty: oldest.qty,
          max_slippage_bps: 100,
          client_id: nextId('s'),
        });
      }
    }

    // Buy a $100 tranche on a dip below the trailing high, while there is
    // room (fewer than MAX_TRANCHES held) and the cash for it. The sell
    // above never funds this buy in the same reply, so it needs cash on
    // hand. close * BPS <= high * (BPS - DIP_BPS), all exact bigint.
    if (
      tranches.length < MAX_TRANCHES &&
      state.cash >= TRANCHE_USDC &&
      close * BPS <= high * (BPS - DIP_BPS)
    ) {
      orders.push({
        side: 'buy',
        symbol: SYMBOL,
        notional_quote_units: TRANCHE_USDC,
        max_slippage_bps: 100,
        client_id: nextId('b'),
      });
    }

    return orders;
  },
});
