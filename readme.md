# Coding Challenge

This repo contains solutions for three problems.

## Contents
- [Problem 1 — Three ways to sum to n](#problem-1--three-ways-to-sum-to-n)
- [Problem 2 — Fancy Form](#problem-2--fancy-form)
- [Problem 3 — Investigation Notes (WalletPage)](#problem-3--investigation-notes-walletpage)

## Problem 1 — Three ways to sum to n

### Task
Provide 3 unique implementations of the following function in JavaScript.

**Input**: `n` — any integer

*Assuming this input will always produce a result less than `Number.MAX_SAFE_INTEGER`.*

**Output**: `return` — summation to `n`, i.e. `sum_to_n(5) === 1 + 2 + 3 + 4 + 5 === 15`.

### Solution
- Source code: https://github.com/trankhanhduy201/code_challenge/tree/main/react/src/problem1

## Problem 2 — Fancy Form

### Task
Create a currency swap form based on the template provided in the folder. A user would use this form to swap assets from one currency to another.

*You may use any third-party plugin, library, and/or framework for this problem.*

### Demo
- Link: https://code-challenge-three-virid.vercel.app
- Source code: https://github.com/trankhanhduy201/code_challenge/tree/main/react/src/problem2

### Run locally
```bash
cd react/src/problem2
npm install
npm run dev
```
Then open the URL printed by Vite (usually `http://localhost:5173`).

### Screenshot
![Currency Swap Form Screenshot](./react/src/problem2/demo/form_image.png)

## Problem 3 — Investigation Notes (WalletPage)

### Task
Review the provided `WalletPage` code (in `old_version_code.js`) and list computational inefficiencies and anti-patterns.

### Solution
- Source code: https://github.com/trankhanhduy201/code_challenge/tree/main/react/src/problem3