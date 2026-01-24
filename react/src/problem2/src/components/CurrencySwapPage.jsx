import { useState, useEffect, memo, Suspense, lazy } from 'react';
import '../styles/CurrencySwapPage.css';

const CurrencySwapForm = lazy(() => import('./CurrencySwapForm'));

const API_URL = 'https://interview.switcheo.com/prices.json';

const LoadingSpinner = memo(() => (
  <div className="loading-state">
    <div className="spinner"></div>
    <p>Loading...</p>
  </div>
));

const CurrencySwapPage = () => {
  const [tokens, setTokens] = useState([]);
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch tokens and prices
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch prices
        const priceResponse = await fetch(API_URL);
        const rawPriceData = await priceResponse.json();
        
        // Create priceMap
        const priceMap = {};
        const currencyLatestData = {};
        
        rawPriceData.forEach((item) => {
          const { currency, date, price } = item;
          
          // Initialize price map for currency if not exists
          if (!priceMap[currency]) {
            priceMap[currency] = {};
          }
          
          // Store price by datetime
          priceMap[currency][date] = parseFloat(price);
          
          // Track latest price by comparing dates
          if (!currencyLatestData[currency] || new Date(date) > new Date(currencyLatestData[currency].date)) {
            currencyLatestData[currency] = {
              name: currency,
              price: parseFloat(price),
              date: date
            };
          }
        });
        
        // Convert latest data to token list
        const tokenList = Object.values(currencyLatestData);
        
        setPrices(priceMap);
        setTokens(tokenList);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Show loading state
  if (loading) {
    return (
      <LoadingSpinner />
    );
  }

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <CurrencySwapForm
        tokens={tokens}
        prices={prices}
      />
    </Suspense>
  );
};

export default memo(CurrencySwapPage);
