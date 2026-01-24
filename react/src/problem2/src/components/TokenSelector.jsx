import { memo } from 'react';
import '../styles/TokenSelector.css';

const TokenSelector = ({ selectedToken, onOpenModal, placeholder, disabled = false }) => {
  return (
    <button
      className={`token-selector-btn${disabled ? ' disabled' : ''}`}
      onClick={onOpenModal}
      disabled={disabled}
    >
      {selectedToken ? (
        <>
          <img 
            src={`/tokens/${selectedToken.name}.svg`}
            alt={selectedToken.name}
            className="token-icon"
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
            onLoad={(e) => {
              e.target.style.display = 'inline-block';
            }}
          />
          <span className="token-name">{selectedToken.name}</span>
        </>
      ) : (
        <span className="placeholder">{placeholder}</span>
      )}
      <span className="chevron">▼</span>
    </button>
  );
};

export default memo(TokenSelector);
