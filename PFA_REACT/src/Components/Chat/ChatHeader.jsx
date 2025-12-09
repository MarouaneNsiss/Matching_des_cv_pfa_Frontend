import React from 'react';

const ChatHeader = ({ currentReceiver }) => {
  return (
    <div className="border-b px-4 py-2 font-semibold bg-gray-100 flex items-center">
      <div className="relative w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center mr-3">
        <span className="font-bold text-lg">
          {currentReceiver?.name && currentReceiver.name.charAt(0).toUpperCase()}
        </span>
        {currentReceiver?.isOnline && (
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
        )}
      </div>
      {currentReceiver?.name}
    </div>
  );
};

export default ChatHeader;
