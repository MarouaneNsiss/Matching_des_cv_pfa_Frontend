import React from 'react';
import Message from './Message';

const MessageList = ({ 
  messages, 
  loggedInUser, 
  deleteMessage, 
  handleImageClick,
  messagesEndRef 
}) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-white">
      {messages.map((msg, i) => (
        <Message 
          key={i}
          message={msg}
          isMe={msg.senderId === loggedInUser}
          onDelete={deleteMessage}
          onImageClick={handleImageClick}
        />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
