import { useState } from 'react';

export const useSwapPair = () => {
  const [from, setFrom] = useState({ token: null, amount: '' });
  const [to, setTo] = useState({ token: null, amount: '0' });

  const updateFromToken = (token) => setFrom(state => ({ ...state, token: { ...token } }));
  const updateFromAmount = (amount) => setFrom(state => ({ ...state, amount }));
  const updateToToken = (token) => setTo(state => ({ ...state, token: { ...token } }));
  const updateToAmount = (amount) => setTo(state => ({ ...state, amount }));

  const swapPairs = () => {
    setFrom({ token: { ...(to.token ?? {}) }, amount: to.amount });
    setTo({ token: { ...(from.token ?? {}) }, amount: from.amount });
  };

  return {
    from,
    to,
    updateFromToken,
    updateFromAmount,
    updateToToken,
    updateToAmount,
    swapPairs,
  };
};
