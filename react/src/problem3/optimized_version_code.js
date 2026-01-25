// Optimized version of the provided WalletPage snippet.
//
// Goals of this rewrite:
// - Fix correctness bugs (e.g., undefined variables, missing comparator return)
// - Remove unnecessary recomputation (e.g., `prices` in a memo that doesn’t use it)
// - Reduce repeated work (e.g., repeated priority lookups during sort, double-mapping)
// - Improve React list rendering stability (avoid `key={index}`)
//
// Note: This file keeps the same “TS-in-JS” style as the original snippet
// (interfaces, React.FC typings). In a real codebase this should be `.tsx`.

interface WalletBalance {
  currency: string;
  amount: number;
  // The original code uses `balance.blockchain`, but the interface didn’t include it.
  // Adding it here fixes the type mismatch and documents expectations.
  blockchain: string;
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
  priority: number;
}

interface Props extends BoxProps {}

// Use a constant lookup table instead of a switch created per-render.
// This makes priority lookup O(1) and avoids re-creating the mapping.
const BLOCKCHAIN_PRIORITY: Record<string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

const DEFAULT_PRIORITY = -99;

const getPriority = (blockchain: string): number => {
  // Avoid `any`: this prevents accidental misspellings from going unnoticed.
  return BLOCKCHAIN_PRIORITY[blockchain] ?? DEFAULT_PRIORITY;
};

const WalletPage: React.FC<Props> = (props: Props) => {
  const { children, ...rest } = props;

  const balances = useWalletBalances();
  const prices = usePrices();

  const formattedSortedBalances = useMemo((): FormattedWalletBalance[] => {
    // Optimization: compute priority and formatted amount once per item.
    // This avoids calling `getPriority()` repeatedly in the sort comparator.
    // Combine “format” + “filter” in a single O(n) pass.
    // (This replaces the previous map+filter two-pass approach.)
    const eligible = balances.reduce<FormattedWalletBalance[]>((acc, balance) => {
      const priority = getPriority(balance.blockchain);

      // Bug fix: the original used an undefined `lhsPriority` variable.
      // Most wallet UIs only show balances with a known chain (priority > DEFAULT)
      // and a positive amount.
      if (priority <= DEFAULT_PRIORITY || balance.amount <= 0) return acc;

      acc.push({
        ...balance,
        priority,
        formatted: balance.amount.toFixed(),
      });

      return acc;
    }, []);

    // Bug fix: comparator must always return a number (including 0 for ties).
    eligible.sort((lhs, rhs) => {
      // Higher priority first.
      if (lhs.priority !== rhs.priority) return rhs.priority - lhs.priority;
      // Optional stable tie-breakers to avoid engine-dependent ordering.
      if (lhs.currency !== rhs.currency) return lhs.currency.localeCompare(rhs.currency);
      return lhs.blockchain.localeCompare(rhs.blockchain);
    });

    return eligible;

    // Important: `prices` is intentionally NOT included here.
    // This memo only depends on balances and would otherwise re-sort on every price tick.
  }, [balances]);

  const rows = useMemo(() => {
    // Optimization: build rows from the already formatted balances.
    // This avoids the unused `formattedBalances` array and avoids double-mapping.
    return formattedSortedBalances.map((balance) => {
      // Robustness: handle missing price -> treat as 0 instead of NaN.
      const price = prices?.[balance.currency] ?? 0;
      const usdValue = price * balance.amount;

      // Rendering: avoid `key={index}`. Sorting changes indices, which triggers
      // unnecessary re-renders and can cause incorrect reconciliation.
      const key = `${balance.blockchain}:${balance.currency}`;

      return (
        <WalletRow
          className={classes.row}
          key={key}
          amount={balance.amount}
          usdValue={usdValue}
          formattedAmount={balance.formatted}
        />
      );
    });
  }, [formattedSortedBalances, prices]);

  return (
    <div {...rest}>
      {rows}
    </div>
  );
};
