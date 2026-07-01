import React, { useState } from 'react';
import './InputBar.css';

function InputBar({ onSubmit, isLoading }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSubmit(input);
      setInput('');
    }
  };

  return (
    <div className="input-bar">
      <form onSubmit={handleSubmit} className="input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter member ID or query (e.g., 'A8228467' or 'Coverage risk for A8228467')..."
          disabled={isLoading}
          className="input-field"
          autoFocus
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="send-button"
        >
          {isLoading ? '⏳ Processing...' : '➤ Send'}
        </button>
      </form>
      <p className="input-hint">
        {'\u{1F4A1}'} Tip: You can ask for single members (A8228467) or multiple members (A8228467, A8446246)
      </p>
    </div>
  );
}

export default InputBar;

