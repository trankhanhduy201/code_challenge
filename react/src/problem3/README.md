# Problem 3 — Investigation Notes (WalletPage)

## Task
Review the provided `WalletPage` code (in `old_version_code.js`) and list computational inefficiencies and anti-patterns.

## Investigated Results

### 1) Incorrect / broken filter logic (also causes wasted work)
- Uses `lhsPriority` inside the `filter` callback, but `lhsPriority` is **undefined**. This is a correctness bug that can throw at runtime and also prevents the intended filtering.
- The filter condition keeps balances with `amount <= 0` (non-positive). In most wallet UIs the intention is typically to keep `amount > 0`; keeping non-positive entries increases list size and downstream work.
- The nested `if` structure obscures intent; a single predicate is clearer and less error-prone.

### 2) `useMemo` dependency misuse → unnecessary recomputation
- `prices` is included in the dependency array for the memoized `sortedBalances`, but `prices` is not used to compute it.
- If `usePrices()` updates frequently, this triggers repeated recomputation of `filter + sort` (an $O(n \log n)$ operation) with no benefit.

### 3) Sorting comparator issues
- The comparator does not return `0` when priorities are equal; it sometimes returns `undefined`.
- That makes ordering potentially unstable/engine-dependent and can lead to unexpected UI changes and extra re-renders.

### 4) Repeated priority computation (constant-factor inefficiency)
- `getPriority` is called:
  - once per item during `filter`, and
  - repeatedly during `sort` (for every pairwise comparison).
- Precomputing priority once per balance (decorate-sort-undecorate) reduces repeated work.

### 5) Duplicate passes over the same array + unused computed data
- `sortedBalances` is mapped twice:
  - once to create `formattedBalances`, and
  - once to create `rows`.
- `formattedBalances` is computed but **never used**, so it is pure wasted CPU and memory.

### 6) React list rendering anti-pattern
- Uses `key={index}` for `WalletRow`.
- Because the list is sorted, indices can change between renders, causing unnecessary re-renders and potentially incorrect reconciliation behavior.

### 7) Type-safety / maintainability issues that commonly lead to runtime churn
- `getPriority(blockchain: any)` uses `any`, reducing compiler help.
- `blockchain` property is not defined in the `WalletBalance` interface (but is used throughout as `balance.blockchain`).
- `WalletBalance` interface lacks a `blockchain` field but the code reads `balance.blockchain`, indicating a mismatch.
- In `rows`, items are typed as `FormattedWalletBalance` even though `sortedBalances` contains `WalletBalance` objects; `formatted` is not guaranteed to exist.

### 8) Price lookup robustness
- `prices[balance.currency] * balance.amount` assumes a price exists.
- Missing prices produce `NaN` and still render rows, causing wasted renders and a broken display.

## File(s)
- `old_version_code.js`

## Optimized File(s)
- `optimized_version_code.js`
