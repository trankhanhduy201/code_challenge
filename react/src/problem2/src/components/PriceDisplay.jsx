import { memo } from 'react';
import '../styles/PriceDisplay.css';

const PriceDisplay = ({ fromTokenName, toTokenName, rate }) => {
  return (
    <div className="price-display">
      <div className="exchange-rate">
        <span className="rate-label">Exchange Rate</span>
        <span className="rate-value">
          1 {fromTokenName} = {rate ? rate.toFixed(6) : 'N/A'} {toTokenName}
        </span>
      </div>
    </div>
  );
};

export default memo(PriceDisplay);
