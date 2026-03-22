import { useState, useEffect, useRef } from 'react';

function ChatBot() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const savedMessages = JSON.parse(localStorage.getItem('chatMessages') || '[]');
    setMessages(savedMessages);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const buildAnswerFromData = (data) => {
    if (!data) return '';
    if (data.AbstractText) return data.AbstractText;
    if (data.Abstract) return data.Abstract;
    if (data.RelatedTopics && data.RelatedTopics.length > 0) {
      const topic = data.RelatedTopics.find((item) => item.Text) || data.RelatedTopics[0];
      if (topic?.Text) return topic.Text;
    }
    if (data.Answer) return data.Answer;
    return '';
  };

  const buildFallbackAnswer = (question) => {
    const lower = question.toLowerCase();
    if (lower.includes('thermo')) {
      return 'Thermodynamics studies how energy, heat, and work move through systems. Core laws cover energy conservation, entropy, and efficiency limits for engines or refrigerators.';
    }
    if (lower.includes('photosynthesis')) {
      return 'Photosynthesis lets plants use sunlight plus water and carbon dioxide to produce glucose for energy and release oxygen. Chlorophyll inside chloroplasts captures light to drive the reaction.';
    }
    if (lower.includes('gravity')) {
      return 'Gravity is the universal attractive force between masses. It keeps planets in orbit, pulls objects to Earth, and is described by Newtonian gravity and general relativity.';
    }
    if (lower.match(/\bsolve\b|\bequation\b|\bmath\b/)) {
      return 'Solve equations by isolating the variable step-by-step, keeping both sides balanced, checking units, and substituting known values last. Share the exact equation for a walkthrough.';
    }
    return `I could not find an exact reference, but break "${question}" into keywords. Collect definitions, key facts, and one example, then restate the idea in your own words and practice a related problem.`;
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(inputMessage)}&format=json&no_redirect=1&no_html=1`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error:', response.status, errorData);
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      let aiResponse = buildAnswerFromData(data);
      if (!aiResponse) {
        aiResponse = buildFallbackAnswer(inputMessage);
      }

      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString()
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      localStorage.setItem('chatMessages', JSON.stringify(finalMessages));
    } catch (error) {
      console.error('Chat assistant error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Sorry, I could not fetch an answer right now. ${error.message || ''}`.trim(),
        timestamp: new Date().toISOString(),
        isError: true
      };
      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm('Are you sure you want to clear all chat history?')) {
      setMessages([]);
      localStorage.removeItem('chatMessages');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chatbot">
      <div className="chatbot-container">
        <div className="chatbot-header card">
          <div className="chatbot-header-content">
            <h2>AI Study Assistant</h2>
          </div>
          <div className="chatbot-header-actions">
            {messages.length > 0 && (
              <button className="btn btn-secondary" onClick={clearChat}>
                Clear Chat
              </button>
            )}
          </div>
        </div>

        <div className="chat-messages card">
          {messages.length === 0 ? (
            <div className="chat-empty-state">
              <div className="empty-icon">💬</div>
              <h3>Start a Conversation</h3>
              <p>Ask any concept or homework question. The assistant searches public references and adds study guidance.</p>
              <div className="example-questions">
                <p><strong>Example questions:</strong></p>
                <ul>
                  <li>Explain thermodynamics in simple language</li>
                  <li>Steps to solve 2x + 5 = 15</li>
                  <li>Why is photosynthesis important?</li>
                  <li>Tips for memorizing history dates</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${message.role === 'user' ? 'message-user' : 'message-assistant'} ${message.isError ? 'message-error' : ''}`}
                >
                  <div className="message-avatar">
                    {message.role === 'user' ? '👤' : '🤖'}
                  </div>
                  <div className="message-content">
                    <div className="message-header">
                      <span className="message-sender">
                        {message.role === 'user' ? 'You' : 'AI Assistant'}
                      </span>
                      <span className="message-time">
                        {new Date(message.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <div className="message-text">{message.content}</div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="message message-assistant">
                  <div className="message-avatar">🤖</div>
                  <div className="message-content">
                    <div className="message-header">
                      <span className="message-sender">AI Assistant</span>
                    </div>
                    <div className="message-text typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="chat-input-section card">
          <textarea
            className="chat-input"
            placeholder="Type your question here..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            rows="3"
            disabled={isLoading}
          />
          <button
            className="btn btn-primary"
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading}
          >
            {isLoading ? 'Searching...' : 'Send Message'}
          </button>
        </div>

        <div className="chatbot-info card">
          <h4>Tip</h4>
          <ul className="tips-list">
            <li>→ Responses blend public summaries with structured study advice</li>
            <li>→ For detailed math steps, include the entire equation</li>
            <li>→ If the answer seems short, ask follow-up questions</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ChatBot;