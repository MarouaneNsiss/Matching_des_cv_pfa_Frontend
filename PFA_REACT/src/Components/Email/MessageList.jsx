import React, { useState } from 'react';

const MessageList = ({
  messages,
  view,
  selectedMessages,
  toggleSelectAll,
  toggleMessageSelection,
  handleDeleteMessages,
  handleMarkAsRead,
  fetchMessageDetails,
  getTimeDisplay,
}) => {
  const [searchQuery, setSearchQuery] = useState(''); // Local state for MessageList

  const filteredMessages = messages.filter(message => {
    const searchTerm = searchQuery.toLowerCase();
    const senderInfo = `${message.sender?.prenom || ''} ${message.sender?.nom || ''} ${message.sender?.email || ''}`.toLowerCase();
    const recipientInfo = `${message.recipient?.prenom || ''} ${message.recipient?.nom || ''} ${message.recipient?.email || ''}`.toLowerCase();
    const content = `${message.objet || ''} ${message.content || ''}`.toLowerCase();
    return senderInfo.includes(searchTerm) || recipientInfo.includes(searchTerm) || content.includes(searchTerm);
  });

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow mr-4 mt-4">
      <div className="border-b flex items-center px-4 py-2 bg-gray-50">
        <input
          type="checkbox"
          className="mr-4"
          checked={selectedMessages.length === messages.length && messages.length > 0}
          onChange={toggleSelectAll}
        />
        <div className="flex-1 flex space-x-2">
          {selectedMessages.length > 0 ? (
            <>
              <button
                className="text-gray-500 hover:bg-gray-200 p-1 rounded-full"
                onClick={handleDeleteMessages}
                title="Delete"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7 PENNYm5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              <button
                className="text-gray-500 hover:bg-gray-200 p-1 rounded-full"
                onClick={() => handleMarkAsRead(true)}
                title="Mark as Read"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76" />
                </svg>
              </button>
              <button
                className="text-gray-500 hover:bg-gray-200 p-1 rounded-full"
                onClick={() => handleMarkAsRead(false)}
                title="Mark as Unread"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </button>
            </>
          ) : (
            <button className="text-gray-500 hover:bg-gray-200 p-1 rounded-full" title="Refresh">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          )}
        </div>
        <div className="flex items-center">
          <div className="relative">
            <input
              type="text"
              className="px-3 py-1 border rounded-lg text-sm"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setSearchQuery('')}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <div className="flex items-center text-xs text-gray-500 ml-4">
            <span>{messages.length} messages</span>
          </div>
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="p-8 text-center text-gray-500">No messages found</div>
      ) : filteredMessages.length === 0 ? (
        <div className="p-8 text-center text-gray-500">No matching messages found</div>
      ) : (
        <div>
          <div className="py-2 px-4 border-b font-medium text-gray-700">Messages</div>
          <div className="max-h-[470px] overflow-y-auto">
            <ul>
              {filteredMessages.map((message) => (
                <li
                  key={message.id}
                  className={`border-b hover:bg-gray-100 px-4 py-3 cursor-pointer flex items-center ${!message.isSeen && view === 'inbox' ? 'font-medium bg-blue-50' : 'bg-white'}`}
                  onClick={() => fetchMessageDetails(message.id)}
                >
                  <div className="flex items-center mr-4">
                    <input
                      type="checkbox"
                      className="mr-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMessageSelection(message.id);
                      }}
                      checked={selectedMessages.includes(message.id)}
                    />
                    <button
                      className="text-gray-400 hover:text-yellow-500"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                    </button>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center">
                      <span className="font-medium mr-2 truncate">
                        {view === 'inbox'
                          ? `${message.sender?.prenom || ''} ${message.sender?.nom || ''}`
                          : `${message.recipient?.prenom || ''} ${message.recipient?.nom || ''}`}
                      </span>
                      <span className="text-xs text-gray-500">
                        {view === 'inbox' ? message.sender?.email : message.recipient?.email}
                      </span>
                    </div>
                    <div className="flex">
                      <span className="truncate mr-2 font-medium">{message.objet}</span>
                      <span className="text-gray-500 truncate">
                        {message.content.length > 50
                          ? `${message.content.substring(0, 50)}...`
                          : message.content}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4 flex items-center">
                    {message.pieceJointes && message.pieceJointes.length > 0 && (
                      <span className="mr-3 text-blue-500">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                      </span>
                    )}
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {getTimeDisplay(message.createdDate)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageList;