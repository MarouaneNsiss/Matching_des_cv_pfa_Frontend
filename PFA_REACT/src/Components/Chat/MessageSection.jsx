import React from 'react';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { MessageSquare } from 'lucide-react';

const MessageSection = ({
  currentChatId,
  currentReceiver,
  currentChatMessages,
  loggedInUser,
  deleteMessage,
  handleImageClick,
  messagesEndRef,
  message,
  setMessage,
  mediaFile,
  setMediaFile,
  handleFileUpload,
  sendMessage
}) => {
  return (
    <div className="w-2/3 flex flex-col justify-between">
      {currentChatId ? (
        <>
          <ChatHeader 
            currentReceiver={currentReceiver} 
          />
          
          <MessageList 
            messages={currentChatMessages}
            loggedInUser={loggedInUser}
            deleteMessage={deleteMessage}
            handleImageClick={handleImageClick}
            messagesEndRef={messagesEndRef}
          />
          
          <MessageInput 
            message={message}
            setMessage={setMessage}
            mediaFile={mediaFile}
            setMediaFile={setMediaFile}
            handleFileUpload={handleFileUpload}
            sendMessage={sendMessage}
          />
        </>
      ) : (
        <div className="flex items-center justify-center flex-1 text-gray-400">
          <MessageSquare size={40} className="mr-2" /> Sélectionnez une conversation
        </div>
      )}
    </div>
  );
};

export default MessageSection;
