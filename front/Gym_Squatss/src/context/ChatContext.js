import React, { createContext, useState } from 'react';

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  // Aici stocăm mesajele global
  const [messages, setMessages] = useState([
    { id: 1, text: 'Salut! Sunt asistentul tău virtual. Cu ce te pot ajuta?', sender: 'bot' }
  ]);

  const addMessage = (text, sender) => {
    setMessages(prev => [...prev, { id: Date.now(), text, sender }]);
  };

  return (
    <ChatContext.Provider value={{ messages, addMessage }}>
      {children}
    </ChatContext.Provider>
  );
};