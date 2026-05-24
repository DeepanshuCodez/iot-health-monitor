import React, { useState, useRef, useEffect } from 'react';
import './Chatbox.css';

export default function Chatbox() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const timestamp = getCurrentTime();
      setMessages([{ text: "Hello! How can I help you today?", sender: 'bot', timestamp }]);
    }
  }, [isOpen, messages]);

  const toggleChatbox = () => {
    setIsOpen(!isOpen);
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSend = () => {
    if (input.trim()) {
      const timestamp = getCurrentTime();
      const newUserMessages = [...messages, { text: input, sender: 'user', timestamp }];
      setMessages(newUserMessages);

      const botResponse = getBotResponse(input);
      const finalMessages = [...newUserMessages, { text: botResponse, sender: 'bot', timestamp: getCurrentTime() }];
      setMessages(finalMessages.slice(-50));
      setInput('');
    }
  };

  const getBotResponse = (message) => {
    const lowerMessage = message.toLowerCase();

    // Vital signs detection
    if (lowerMessage.includes('high bp') || lowerMessage.includes('high blood pressure')) {
      return "For high blood pressure:\n1. Sit down and rest in a quiet place\n2. Take deep breaths and try to relax\n3. Avoid caffeine and salty foods\n4. If BP is above 180/120, seek emergency care\n5. Monitor your BP every 15-30 minutes\n6. If it remains high, contact your doctor";
    }

    if (lowerMessage.includes('low spo2') || lowerMessage.includes('low oxygen')) {
      return "For low oxygen levels (SpO2):\n1. Sit in an upright position\n2. Take slow, deep breaths\n3. Ensure good ventilation in the room\n4. If SpO2 is below 90%, seek medical attention\n5. If you have a pulse oximeter, monitor every 15 minutes\n6. If it drops below 88%, go to the emergency room";
    }

    if (lowerMessage.includes('high temperature') || lowerMessage.includes('high fever')) {
      return "For high temperature:\n1. Take over-the-counter fever reducers (if prescribed)\n2. Stay hydrated with water and electrolyte drinks\n3. Use cool compresses on forehead and neck\n4. Take a lukewarm bath\n5. Wear light clothing\n6. If temperature is above 103°F (39.4°C) or lasts more than 3 days, seek medical help";
    }

    // Greeting detection
    if (lowerMessage.match(/^(hi|hello|hey|greetings)/i)) {
      return "Hi there! I'm your health assistant. Please describe how you're feeling today.";
    }

    // Farewell detection
    if (lowerMessage.match(/^(thanks|thank you|bye|goodbye|okay|ok)/i)) {
      return "You're welcome. Stay safe! Don't hesitate to ask if anything feels off.";
    }

    // Doctor consultation question
    if (lowerMessage.match(/should i (go to|see|visit|consult) (a|the) doctor/i)) {
      return "If your symptoms worsen or last longer than 24-48 hours, it's safest to consult a doctor. I can help assess your symptoms, but a medical professional should make the final decision.";
    }

    // Symptom detection
    const symptoms = {
      coldFlu: {
        keywords: ['fever', 'cold', 'cough', 'chills', 'sore throat', 'runny nose', 'congestion'],
        response: "You might have flu-like symptoms. Rest, hydrate, and monitor your temperature. If it lasts more than 2 days, consult a doctor."
      },
      chestHeart: {
        keywords: ['chest pain', 'tightness', 'pressure', 'left arm pain', 'heart beating fast', 'palpitations'],
        response: "Chest symptoms can be serious. Please seek medical attention immediately or visit the ER."
      },
      respiratory: {
        keywords: ['breathless', 'shortness of breath', 'wheezing', 'low oxygen', 'difficulty breathing', 'can\'t breathe'],
        response: "This could be related to your lungs or oxygen levels. It's advised to consult a doctor, especially if it continues."
      },
      neurological: {
        keywords: ['headache', 'blurry vision', 'dizziness', 'confusion', 'faint', 'lightheaded', 'vertigo'],
        response: "These symptoms may relate to blood pressure or dehydration. Sit down, hydrate, and see a doctor if it persists."
      },
      infection: {
        keywords: ['burning sensation', 'pain while urinating', 'stomach cramps', 'nausea', 'vomiting', 'diarrhea'],
        response: "These could point to a urinary or digestive infection. Consult a healthcare provider."
      }
    };

    for (const [category, data] of Object.entries(symptoms)) {
      if (data.keywords.some(keyword => lowerMessage.includes(keyword))) {
        return data.response;
      }
    }

    // Default response
    return "I'm not sure I understand. Could you please describe your symptoms or vital signs in more detail?";
  };

  return (
    <>
      {/* Chat Button */}
      <button className="chat-button" onClick={toggleChatbox}>
        <span role="img" aria-label="chat">💬</span>
        Health Assistant
      </button>

      {/* Full-screen Chat Window */}
      <div className={`chat-window ${isOpen ? 'isOpen' : ''}`}>
        <div className="chat-header">
          <h2>Health Assistant Chatbot</h2>
          <button className="close-button" onClick={toggleChatbox}>&times;</button>
        </div>
        
        <div className="chat-messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message-container ${msg.sender}`}>
              <div className="message-avatar">
                {msg.sender === 'bot' ? '🤖' : '👤'}
              </div>
              <div className="message-content">
                <div className={`message ${msg.sender}`}>
                  {msg.text}
                </div>
                <div className="message-timestamp">{msg.timestamp}</div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-container">
          <div className="chat-input">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => { if (e.key === 'Enter') handleSend(); }}
              placeholder="Describe your symptoms..."
            />
            <button className="send-button" onClick={handleSend}>Send</button>
          </div>
          <div className="chat-disclaimer">
            ⚠️ This chat is for basic health guidance only. Consult a licensed medical professional for diagnosis.
          </div>
        </div>
      </div>
    </>
  );
} 