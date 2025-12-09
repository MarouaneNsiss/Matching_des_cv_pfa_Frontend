import React from 'react';
import { Search } from 'lucide-react';

const ChatList = ({
  filteredChats,
  currentChatId,
  searchTerm,
  setSearchTerm,
  onlineUsers,
  handleChatSelect
}) => {
  return (
    <div className="w-1/3 border-r p-3 overflow-y-auto">
      <div className="flex mb-3">
        <Search className="text-gray-400 mr-2" />
        <input
          className="w-full border border-gray-300 px-2 py-1 rounded"
          placeholder="Rechercher..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>
      
      {filteredChats.map(chat => (
        <div
          key={chat.id}
          className={`p-3 rounded cursor-pointer hover:bg-gray-100 flex items-center ${chat.id === parseInt(currentChatId) ? 'bg-blue-50' : ''}`}
          onClick={() => handleChatSelect(chat.id, { id: chat.receiverId, name: chat.name })}
        >
          <div className="relative">
            <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center mr-3">
              <span className="font-bold text-lg">
                {chat.name && chat.name.charAt(0).toUpperCase()}
              </span>
              {onlineUsers.includes(chat.receiverId) && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
              )}
            </div>
          </div>
          <div>
            <div className="font-semibold">{chat.name}</div>
            <div className="text-sm text-gray-500 truncate flex justify-between items-center">
              <span className="max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap">
                {chat.lastMessage}
              </span>
              {chat.unreadCount > 0 && (
                <span className="bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center ml-37">
                  {chat.unreadCount}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatList;