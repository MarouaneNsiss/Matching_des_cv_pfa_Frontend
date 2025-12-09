import React from 'react';

const EmailSidebar = ({ setView, setShowComposeModal, messages, view }) => {
  return (
    <div className="bg-white shadow-sm rounded-lg w-full">
      <div className="p-4">
        <button
          onClick={() => setShowComposeModal(true)}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-3 px-4 flex items-center justify-center shadow-md"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Compose</span>
        </button>
      </div>
      <ul className="py-2">
        <li
          className={`flex items-center px-4 py-2 cursor-pointer ${view === 'inbox' ? 'bg-blue-50 text-blue-600 font-medium' : 'hover:bg-gray-100'}`}
          onClick={() => setView('inbox')}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <span>Inbox</span>
          <span className="ml-auto bg-blue-100 text-blue-600 text-xs font-medium px-2 py-0.5 rounded-full">
            {messages.filter(m => !m.isSeen && view === 'inbox').length || ''}
          </span>
        </li>
        <li
          className={`flex items-center px-4 py-2 cursor-pointer ${view === 'sent' ? 'bg-blue-50 text-blue-600 font-medium' : 'hover:bg-gray-100'}`}
          onClick={() => setView('sent')}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          <span>Sent</span>
        </li>      <li 
        className={`flex items-center px-4 py-2 cursor-pointer ${view === 'draft' ? 'bg-blue-50 text-blue-600 font-medium' : 'hover:bg-gray-100'}`}
      >
        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        <span>Draft</span>
      </li>
      <li 
        className={`flex items-center px-4 py-2 cursor-pointer ${view === 'starred' ? 'bg-blue-50 text-blue-600 font-medium' : 'hover:bg-gray-100'}`}
      >
        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
        <span>Starred</span>
      </li>
      <li 
        className={`flex items-center px-4 py-2 cursor-pointer ${view === 'important' ? 'bg-blue-50 text-blue-600 font-medium' : 'hover:bg-gray-100'}`}
      >
        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
        <span>Important</span>
      </li>
      <li 
        className={`flex items-center px-4 py-2 cursor-pointer ${view === 'trash' ? 'bg-blue-50 text-blue-600 font-medium' : 'hover:bg-gray-100'}`}
      >
        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        <span>Trash</span>
      </li>
    </ul>
  </div>
);
};

export default EmailSidebar;