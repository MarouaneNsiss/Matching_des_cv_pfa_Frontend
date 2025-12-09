import React from 'react';
import { format } from 'date-fns';
import { Check, CheckCheck, FileText, X } from 'lucide-react';

const Message = ({ message: msg, isMe, onDelete, onImageClick }) => {
  return (
    <div className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`
          rounded-lg 
          p-2 
          max-w-[70%] 
          break-words 
          ${isMe ? 'bg-blue-100 rounded-tr-none' : 'bg-gray-200 rounded-tl-none'}
        `}
      >
        {msg.type === 'TEXT' && (
          <div>
            {msg.content}
            {isMe && ( 
              <button 
                className="text-gray-500 hover:text-gray-700 ml-2"
                title="Delete"
                onClick={() => onDelete(msg.id)}
              >
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        )}

        {msg.type === 'IMAGE' && msg.media && (
          <div className="relative inline-block">
            <img
              src={`data:image/jpeg;base64,${msg.media}`}
              alt="media"
              className="rounded max-w-full h-auto"
              onClick={() => onImageClick(`data:image/jpeg;base64,${msg.media}`)}
            />
            {isMe && (
              <button 
                className="absolute top-2 right-2 text-white bg-black bg-opacity-50 rounded-full p-1"
                title="Delete"
                onClick={() => onDelete(msg.id)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        )}

        {msg.type === 'DOCUMENT' && (
          <div className="flex items-center space-x-2 bg-gray-100 p-2 rounded relative">
            <FileText size={24} className="text-red-500" />
            <div>
              <button 
                onClick={() => {
                  const byteCharacters = atob(msg.media);
                  const byteNumbers = new Array(byteCharacters.length);
                  for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                  }
                  const byteArray = new Uint8Array(byteNumbers);
                  const blob = new Blob([byteArray], { type: 'application/pdf' });
                  const link = document.createElement('a');
                  link.href = URL.createObjectURL(blob);
                  link.download = 'document.pdf';
                  link.click();
                }} 
                className="text-blue-500 hover:underline"
              >
                document
              </button>
            </div>
            {isMe && (
              <button 
                className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                title="Delete"
                onClick={() => onDelete(msg.id)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        )}

        {msg.type === 'VIDEO' && msg.media && (
          <div className="relative">
            <video 
              controls 
              className="max-w-full rounded"
              src={`data:video/mp4;base64,${msg.media}`}
            >
              Your browser does not support the video tag.
            </video>
            {isMe && (
              <button 
                className="absolute top-2 right-2 text-white bg-black bg-opacity-50 rounded-full p-1"
                title="Delete"
                onClick={() => onDelete(msg.id)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        )}

        <div className={`
          text-right 
          text-xs 
          text-gray-500 
          mt-1 
          flex 
          items-center 
          justify-end
          space-x-1
        `}>
          <span>{format(new Date(msg.createdAt || new Date()), 'HH:mm')}</span>
          {isMe && (msg.state === 'SEEN' ? 
            <CheckCheck size={16} className="text-blue-500" /> : 
            <Check size={16} className="text-gray-400" />
          )}
        </div>
      </div>
    </div>
  );
};

export default Message;
