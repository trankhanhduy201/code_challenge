import { useEffect, useCallback, memo, useRef } from 'react';
import '../styles/CurrencySwapForm.css';
import TokenSelector from './TokenSelector';
import TokenModal from './TokenModal';
import PriceDisplay from './PriceDisplay';
import { useSubmit } from '../hooks/useSubmit';
import { useSwapPair } from '../hooks/useSwapPair';
import { useTokenModal } from '../hooks/useTokenModal';

// Common function to validate amount
const isValidAmount = (value) => {
  return value && 
    !isNaN(value) && 
    parseFloat(value) > 0 && 
    parseFloat(value) <= Number.MAX_SAFE_INTEGER;
};

// Format string number
const formatStringNumber = (num) => 
  num.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');

const CurrencySwapForm = ({ tokens, prices }) => {
  const { from, to, ...swapPair } = useSwapPair();
  const tokenModal = useTokenModal();
  const submit = useSubmit();
  
  // Refs for input groups
  const fromInputGroupRef = useRef(null);
  const toInputGroupRef = useRef(null);

  // Common function to set input group border color
  const setInputGroupBorderColor = (ref, hasError) => {
    if (ref.current) {
      ref.current.classList.toggle('has-error', Boolean(hasError));
    }
  };

  // Reset all errors and border colors
  const resetError = useCallback(() => {
    submit.clearError();
    setInputGroupBorderColor(fromInputGroupRef, false);
    setInputGroupBorderColor(toInputGroupRef, false);
  }, [submit]);

  // Get price by datetime for a currency
  const getPriceByDateTime = useCallback((currency, datetime) => {
    if (!datetime || !prices[currency] || !prices[currency][datetime]) {
      return null;
    }
    return prices[currency][datetime];
  }, [prices]);

  const priceTokenAtDate = useCallback((token, datetime) => {
    if (!token || !datetime) {
      return token ?? null;
    }

    return {
      ...token,
      date: datetime,
      price: getPriceByDateTime(token.name, datetime)
    };
  }, [getPriceByDateTime]);

  // Calculate exchange amount
  const calculateExchange = (amount, from, to) => {
    if (!amount || !from.token?.price || !to.token?.price) {
      return '0';
    }

    const result = (amount * from.token.price) / to.token.price;
    return result.toFixed(6);
  };

  // Fetch tokens and prices
  useEffect(() => {
    if (tokens.length === 0) {
      return;
    }

    const defaultFrom = tokens[0];
    const defaultToBase = tokens[1] ?? tokens[0];
    const defaultTo = priceTokenAtDate(defaultToBase, defaultFrom.date);

    swapPair.updateFromToken(defaultFrom);
    swapPair.updateToToken(defaultTo);
  }, []);

  // Handle token select from modal
  const handleTokenSelect = useCallback((token) => {
    resetError();

    const isFromSelection = tokenModal.activeField === 'from';
    const isToSelection = tokenModal.activeField === 'to';

    const nextFromToken = { ...(isFromSelection ? token : from.token) };
    const pricingDate = isFromSelection ? token.date : from.token?.date;
    const nextToBaseToken = { ...(isToSelection ? token : to.token) };
    const nextToToken = pricingDate ? priceTokenAtDate(nextToBaseToken, pricingDate) : nextToBaseToken;

    if (isFromSelection) {
      swapPair.updateFromToken(nextFromToken);
    }
    if (isFromSelection || isToSelection) {
      swapPair.updateToToken(nextToToken);
    }

    const calculated = calculateExchange(
      parseFloat(from.amount),
      { token: nextFromToken },
      { token: nextToToken }
    );
    swapPair.updateToAmount(calculated);
    tokenModal.closeModal();
  }, [from, to, tokenModal, priceTokenAtDate, swapPair]);

  // Handle from amount change
  const handleFromAmountChange = (e) => {
    resetError();

    // Filter out non-numeric characters, allow only numbers and decimal point
    const value = formatStringNumber(e.target.value);
    swapPair.updateFromAmount(value);
    
    // Clear error border when user enters valid amount
    setInputGroupBorderColor(fromInputGroupRef, false);

    if (value && from.token && to.token) {
      const calculated = calculateExchange(parseFloat(value), from, to);
      swapPair.updateToAmount(calculated);
    } else {
      swapPair.updateToAmount('0');
    }
    submit.clearError();
  };

  // Handle to amount change
  const handleToAmountChange = (e) => {
    resetError();

    // Filter out non-numeric characters, allow only numbers and decimal point
    const value = formatStringNumber(e.target.value);
    swapPair.updateToAmount(value);
    
    // Clear error border when user enters valid amount
    setInputGroupBorderColor(toInputGroupRef, false);

    if (value && from.token && to.token) {
      const calculated = calculateExchange(parseFloat(value), to, from);
      swapPair.updateFromAmount(calculated);
    } else {
      swapPair.updateFromAmount('0');
    }
    submit.clearError();
  };

  // Validate form
  const validateForm = () => {
    resetError();

    if (!from.token) {
      submit.setError('Please select a source token');
      setInputGroupBorderColor(fromInputGroupRef, true);
      return false;
    }
    if (!to.token) {
      submit.setError('Please select a destination token');
      setInputGroupBorderColor(toInputGroupRef, true);
      return false;
    }
    if (from.token.price && to.token.price == null) {
      submit.setError(`No price data available for ${to.token.name} on ${new Date(from.token.date).toLocaleDateString()}`);
      setInputGroupBorderColor(toInputGroupRef, true);
      return false;
    }
    if (!isValidAmount(from.amount)) {
      submit.setError('Please enter a valid amount');
      setInputGroupBorderColor(fromInputGroupRef, true);
      return false;
    }
    if (!isValidAmount(to.amount)) {
      submit.setError('Please enter a valid amount');
      setInputGroupBorderColor(toInputGroupRef, true);
      return false;
    }
    if (from.token.name === to.token.name) {
      submit.setError('Please select different tokens');
      setInputGroupBorderColor(fromInputGroupRef, true);
      setInputGroupBorderColor(toInputGroupRef, true);
      return false;
    }
    return true;
  };

  // Handle swap submission
  const handleSwapSubmitting = async () => {
    if (!validateForm()) {
      return;
    }

    resetError();
    submit.setSubmitting(true);

    try {
      // Simulate API call with timeout
      await new Promise(resolve => setTimeout(resolve, 2000));

      submit.setSuccess(
        `Successfully swapped ${from.amount} ${from.token.name} for ${to.amount} ${to.token.name}!`
      );
      swapPair.updateFromAmount('');
      swapPair.updateToAmount('0');
    } catch (err) {
      submit.setError('Swap failed. Please try again.');
    } finally {
      submit.setSubmitting(false);
    }
  }

  // Handle token swap (reverse)
  const handleSwapTokens = () => {
    resetError();
    swapPair.swapPairs();
  };

  // Handle open token modal
  const handleOpenFromTokenModal = useCallback(() => {
    tokenModal.openModal('from');
  }, []);

  const handleOpenToTokenModal = useCallback(() => {
    tokenModal.openModal('to');
  }, []);

  return (
    <div className="currency-swap-container">
      <div className="swap-card">
        <h1 className="swap-title">Currency Swap</h1>
        <p className="swap-subtitle">Exchange your tokens instantly</p>

        {submit.error && <div className="error-message">{submit.error}</div>}
        {submit.successMessage && <div className="success-message">{submit.successMessage}</div>}

        <div className="swap-form">
          {/* From Section */}
          <div className="swap-section">
            <label className="section-label">You send</label>
            <div className="token-input-group" ref={fromInputGroupRef}>
              <input
                type="text"
                value={from.amount}
                onChange={handleFromAmountChange}
                placeholder="0.00"
                className="amount-input"
                disabled={!from.token}
              />
              <TokenSelector
                disabled={!from.token}
                selectedToken={from.token}
                onOpenModal={handleOpenFromTokenModal}
                placeholder="Select token"
              />
            </div>
            {from.token && (
              <div className="price-info">
                Price: ${from.token.price.toFixed(6)} ({new Date(from.token.date).toUTCString()})
              </div>
            )}
          </div>

          {/* Swap Button */}
          <button
            className="swap-toggle-btn"
            onClick={handleSwapTokens}
            disabled={!from.token || !to.token || to.token.price === null}
            title="Swap tokens"
          >
            ⇅
          </button>

          {/* To Section */}
          <div className="swap-section">
            <label className="section-label">You receive</label>
            <div className="token-input-group" ref={toInputGroupRef}>
              <input
                type="text"
                value={to.amount}
                onChange={handleToAmountChange}
                placeholder="0.00"
                className="amount-input"
                disabled={!to.token || to.token.price === null}
              />
              <TokenSelector
                disabled={!to.token}
                selectedToken={to.token}
                onOpenModal={handleOpenToTokenModal}
                placeholder="Select token"
              />
            </div>
            {to.token && (
              <>
                {to.token.price !== null ? (
                  <div className="price-info">
                    Price: ${to.token.price.toFixed(6)} ({new Date(to.token.date).toUTCString()})
                  </div>
                ) : (
                  <div className="price-info error-text">
                    No price data available for {to.token.name} on {new Date(to.token.date).toUTCString()}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Exchange Rate */}
          {from.token && to.token && (
            <PriceDisplay
              fromTokenName={from.token.name}
              toTokenName={to.token.name}
              rate={
                to.token.price
                ? from.token.price / to.token.price
                : null
              }
            />
          )}

          {/* Submit Button */}
          <button
            className="swap-button"
            onClick={handleSwapSubmitting}
            disabled={submit.submitting || !from.token || !to.token || !from.amount || to.token.price === null }
          >
            {submit.submitting ? (
              <>
                <span className="button-spinner"></span>
                Processing...
              </>
            ) : (
              'SWAP'
            )}
          </button>
        </div>

        {/* Token Modal */}
        {tokenModal.isModalOpen && <TokenModal
          isOpen={tokenModal.isModalOpen}
          tokens={tokens}
          selectedToken={
            tokenModal.activeField === 'from' ? from.token :
              tokenModal.activeField === 'to' ? to.token : null}
          onSelect={handleTokenSelect}
          onClose={tokenModal.closeModal}
        />}
      </div>
    </div>
  );
};

export default memo(CurrencySwapForm);
