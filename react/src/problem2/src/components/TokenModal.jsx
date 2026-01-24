import React, { useState, useRef, memo, useCallback, useMemo, useEffect } from 'react';
import { debounce } from 'lodash';
import { List } from 'react-window';
import '../styles/TokenModal.css';

const ROW_HEIGHT = 48;
const LIST_HEIGHT = 500;

const TokenModal = ({ isOpen, tokens, selectedToken, onSelect, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const listRef = useRef(null);

  // Debounced function to update search term
  const debouncedUpdate = useMemo(
    () => debounce((value) => {
      setDebouncedSearchTerm(value);
      setIsSearching(false);
    }, 300),
    []
  );

  const filteredTokens = useMemo(() => 
    tokens.filter((token) =>
      token.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    ),
    [tokens, debouncedSearchTerm]
  );

  // Handle search input change
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setIsSearching(true);
    debouncedUpdate(value);
  };

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedUpdate.cancel();
    };
  }, [debouncedUpdate]);

  // Scroll to selected item when modal opens
  useEffect(() => {
    if (isOpen && selectedToken && filteredTokens.length > 0) {
      const selectedIndex = filteredTokens.findIndex(
        token => token.name === selectedToken.name
      );
      
      if (selectedIndex !== -1 && listRef.current) {
        // Use requestAnimationFrame to ensure DOM is ready
        requestAnimationFrame(() => {
          const element = listRef.current?.element;
          if (element) {
            const itemPosition = selectedIndex * ROW_HEIGHT;
            const containerHeight = LIST_HEIGHT;
            const scrollPosition = itemPosition - (containerHeight / 2) + 150; // Center the item
            element.scrollTo({
              top: Math.max(0, scrollPosition),
              behavior: 'smooth'
            });
          }
        });
      }
    }
  }, [isOpen, selectedToken, filteredTokens]);

  const handleSelect = useCallback((token) => {
    onSelect(token);
    setSearchTerm('');
    onClose();
  }, [onSelect, onClose]);

  // Virtual list row renderer
  const RowComponent = useCallback(({ index, style, ariaAttributes }) => {
    const token = filteredTokens[index];
    const isSelected = selectedToken?.name === token.name;
    
    return (
      <div
        {...ariaAttributes}
        style={style}
        className={`token-item ${isSelected ? 'selected' : ''}`}
        onClick={() => handleSelect(token)}
      >
        <img
          src={`/tokens/${token.name}.svg`}
          alt={token.name}
          className="token-item-icon"
          loading="lazy"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
          onLoad={(e) => {
            e.target.style.display = 'block';
          }}
        />
        <span className="token-item-name">{token.name}</span>
      </div>
    );
  }, [filteredTokens, selectedToken, handleSelect]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>

        <div className="modal-search">
          <input
            type="text"
            placeholder="Search token..."
            value={searchTerm}
            onChange={handleSearchChange}
            autoFocus
            className="search-input"
          />
          {isSearching && <span className="search-indicator">Searching...</span>}
        </div>

        <div className={`modal-list ${isSearching ? 'searching' : ''}`}>
          {filteredTokens.length > 0 ? (
            <List
              listRef={listRef}
              style={{ height: LIST_HEIGHT, width: '100%' }}
              rowComponent={RowComponent}
              rowCount={filteredTokens.length}
              rowHeight={ROW_HEIGHT}
              rowProps={{}}
            />
          ) : (
            <div className="no-results">No tokens found</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(TokenModal);
