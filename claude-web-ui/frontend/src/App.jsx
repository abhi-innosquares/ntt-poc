import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ChatInterface from './components/ChatInterface';
import JourneyPanel from './components/JourneyPanel';
import './App.css';

const API_BASE = '/api';

function App() {
  // Initialize activeTab from localStorage, default to 'journey'
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const saved = localStorage.getItem('activeTab');
      return saved || 'journey';
    } catch (error) {
      return 'journey';
    }
  });
  const [journeyData, setJourneyData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Persist activeTab to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('activeTab', activeTab);
    } catch (error) {
      console.warn('Failed to save active tab:', error);
    }
  }, [activeTab]);

  // Load journey data from backend on mount
  useEffect(() => {
    const fetchJourneys = async () => {
      try {
        const response = await axios.get(`${API_BASE}/journeys`);
        setJourneyData(response.data);
      } catch (error) {
        console.error('Failed to load journeys:', error);
        setJourneyData([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchJourneys();
  }, []);

  // Function to refresh journey data (called when new journey is added)
  const refreshJourneys = async () => {
    try {
      const response = await axios.get(`${API_BASE}/journeys`);
      setJourneyData(response.data);
    } catch (error) {
      console.error('Failed to refresh journeys:', error);
    }
  };

  return (
    <div className="app-container">
      <div className="tabs-container">
        <div className="main-header">
          <img src="/nnt_logo.png" alt="NNT Logo" className="header-logo" />
          <h1>Agentic.X</h1>
        </div>
        <div className="tabs-header">
          <button
            className={`tab-button ${activeTab === 'query' ? 'active' : ''}`}
            onClick={() => setActiveTab('query')}
          >
            Agentic.X
          </button>
          <button
            className={`tab-button ${activeTab === 'journey' ? 'active' : ''}`}
            onClick={() => setActiveTab('journey')}
          >
            Agent Journey
          </button>
        </div>
        
        <div className="tabs-content">
          <div className={`tab-panel ${activeTab === 'query' ? 'active' : 'hidden'}`}>
            <ChatInterface onJourneyUpdate={refreshJourneys} />
          </div>
          <div className={`tab-panel ${activeTab === 'journey' ? 'active' : 'hidden'}`}>
            {loading ? (
              <div style={{ padding: '20px', textAlign: 'center' }}>Loading journeys...</div>
            ) : (
              <JourneyPanel journeyData={journeyData} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

