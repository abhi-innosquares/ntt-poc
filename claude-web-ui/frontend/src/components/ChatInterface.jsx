import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import Message from './Message';
import InputBar from './InputBar';
import ProgressPanel from './ProgressPanel';
import './ChatInterface.css';

// Use relative URL - Vite proxy will forward to backend
const API_BASE = '/api';
const EXECUTION_STATE_KEY = 'execution_state';

function ChatInterface({ onJourneyUpdate = () => {} }) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('chat_messages');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.warn('Failed to load messages:', error);
    }
    return [
      {
        id: 'welcome',
        type: 'assistant',
        content: 'Welcome to Healthcare Agentic Platform Assistant! I can help you analyze member coverage, medical risk, and medication adherence. Please enter a member ID to begin.',
        timestamp: Date.now()
      }
    ];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(() => {
    try {
      const saved = localStorage.getItem(EXECUTION_STATE_KEY);
      if (saved) {
        const state = JSON.parse(saved);
        return state.sessionId || null;
      }
    } catch (error) {
      console.warn('Failed to load session ID:', error);
    }
    return null;
  });
  const [sessionStatus, setSessionStatus] = useState(null);
  const [eventSource, setEventSource] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [lastUserInput, setLastUserInput] = useState(null);
  const messagesEndRef = useRef(null);

  // Persist messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('chat_messages', JSON.stringify(messages));
    } catch (error) {
      console.warn('Failed to save messages:', error);
    }
  }, [messages]);

  // Persist execution state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(EXECUTION_STATE_KEY, JSON.stringify({ isLoading, sessionId }));
    } catch (error) {
      console.warn('Failed to save execution state:', error);
    }
  }, [isLoading, sessionId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Cleanup event source on unmount
  useEffect(() => {
    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [eventSource]);

  const submitQuery = async (userInput) => {
    // Track last input and reset retry
    setLastUserInput(userInput);
    setRetryCount(0);
    // Add user message
    const userMessage = {
      id: `msg_${Date.now()}`,
      type: 'user',
      content: userInput,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMessage]);

    setIsLoading(true);

    try {
      // Submit query to backend
      const response = await axios.post(`${API_BASE}/query`, { query: userInput });
      const newSessionId = response.data.sessionId;
      setSessionId(newSessionId);

      // Add assistant message indicating processing started
      const processingMessage = {
        id: `msg_${Date.now()}`,
        type: 'assistant',
        content: 'Query received. Initializing Claude Code...',
        timestamp: Date.now(),
        isStreaming: true
      };
      setMessages(prev => [...prev, processingMessage]);

      // Connect to event stream for real-time updates
      connectToStream(newSessionId);
    } catch (error) {
      console.error('Error submitting query:', error);
      const errorMessage = {
        id: `msg_${Date.now()}`,
        type: 'assistant',
        content: `Error: ${error.response?.data?.error || error.message}`,
        timestamp: Date.now(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsLoading(false);
    }
  };

  // Start a query without echoing the user message (used for automatic retry)
  const startQueryWithoutUserEcho = async (userInput) => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/query`, { query: userInput });
      const newSessionId = response.data.sessionId;
      setSessionId(newSessionId);

      const retryMessage = {
        id: `msg_${Date.now()}`,
        type: 'assistant',
        content: 'Retrying query...',
        timestamp: Date.now(),
        isStreaming: true
      };
      setMessages(prev => [...prev, retryMessage]);

      connectToStream(newSessionId);
    } catch (error) {
      console.error('Error submitting retry:', error);
      const errorMessage = {
        id: `msg_${Date.now()}`,
        type: 'assistant',
        content: `Retry failed: ${error.response?.data?.error || error.message}`,
        timestamp: Date.now(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsLoading(false);
    }
  };

  const connectToStream = (sid) => {
    const es = new EventSource(`${API_BASE}/session/${sid}/stream`);

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'init' || data.type === 'update') {
          setSessionStatus(data.session);
          updateMessagesWithProgress(data.session);
          // If backend marks session completed or error, fetch final result immediately
          if (data.session?.status === 'completed' || data.session?.status === 'error') {
            es.close();
            fetchFinalResult(sid);
          }
        } else if (data.type === 'complete') {
          es.close();
          fetchFinalResult(sid);
        }
      } catch (error) {
        console.error('Error parsing stream data:', error);
      }
    };

    es.onerror = () => {
      // When server ends the stream on completion, EventSource raises an error
      // Attempt to fetch final result rather than treating as a hard error
      console.warn('Stream ended or connection error - fetching final result');
      es.close();
      fetchFinalResult(sid);
    };

    setEventSource(es);
  };

  const updateMessagesWithProgress = (session) => {
    // Update journey data if available
    if (session.journey) {
      onJourneyUpdate(session.journey);
    }

    setMessages(prev => {
      const updated = [...prev];
      const lastMsg = updated[updated.length - 1];

      if (lastMsg && lastMsg.type === 'assistant' && lastMsg.isStreaming) {
        // Update last message with current progress
        lastMsg.output = session.output;
        lastMsg.progress = session.progress;
        lastMsg.status = session.status;

        // Live-render partial output as it streams in
        if (session.output && session.output.length > 0) {
          lastMsg.content = formatResults(session.output);
          lastMsg.isError = false;
        }
      }

      return updated;
    });
  };

  const fetchFinalResult = async (sid) => {
    try {
      const response = await axios.get(`${API_BASE}/session/${sid}/result`);
      const result = response.data;

      // If journey data was extracted by backend, refresh the journey view
      if (result.journey) {
        console.log('✓ Journey data detected, refreshing journey panel');
        // Trigger refresh of journey data from parent
        onJourneyUpdate();
      }

      setMessages(prev => {
        const updated = [...prev];
        const lastMsg = updated[updated.length - 1];

        if (lastMsg && lastMsg.type === 'assistant' && lastMsg.isStreaming) {
          lastMsg.isStreaming = false;
          lastMsg.output = result.output;
          lastMsg.status = result.status;

          if (result.status === 'completed') {
            lastMsg.content = formatResults(result.output);
            lastMsg.isError = false;
          } else if (result.status === 'error') {
            // Auto-retry once on timeout errors
            if (result.error && /timeout/i.test(result.error) && retryCount < 1 && lastUserInput) {
              lastMsg.content = `Processing error: ${result.error}. Retrying once...`;
              lastMsg.isError = false;
              // Commit this message update before retrying
              setRetryCount((c) => c + 1);
              // Trigger retry without echoing user input
              startQueryWithoutUserEcho(lastUserInput);
            } else {
              lastMsg.content = `Processing completed with error: ${result.error || 'Unknown error'}`;
              lastMsg.isError = true;
            }
          }
        }

        return updated;
      });

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching result:', error);
      setIsLoading(false);
    }
  };

  const formatResults = (outputArray) => {
    // Extract plain text results from output
    if (!outputArray || outputArray.length === 0) return 'Processing complete.';

    // Get all stdout content and join it
    const resultLines = outputArray
      .filter(item => item.type === 'stdout')
      .map(item => item.content)
      .join('');

    if (!resultLines) return 'No output received.';

    // Return raw content - let CSS handle the formatting
    return resultLines;
  };

  return (
    <div className="chat-interface">
      <div className="messages-container">
        {messages.map(message => (
          <Message key={message.id} message={message} />
        ))}
        {isLoading && sessionStatus && (
          <ProgressPanel session={sessionStatus} />
        )}
        <div ref={messagesEndRef} />
      </div>

      <InputBar onSubmit={submitQuery} isLoading={isLoading} />
    </div>
  );
}

export default ChatInterface;

