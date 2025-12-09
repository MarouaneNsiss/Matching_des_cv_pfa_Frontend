import React from 'react';
import { Send, PaperclipIcon, Image, X, FileText } from 'lucide-react';

const MessageInput = ({ 
  message, 
  setMessage, 
  mediaFile, 
  setMediaFile, 
  handleFileUpload, 
  sendMessage 
}) => {
  return (
    <div className="border-t p-3 bg-white">
      <input
        className="w-full border px-3 py-2 rounded mb-2"
        placeholder="Écrire un message..."
        value={message.content}
        onChange={e => setMessage(prev => ({ ...prev, content: e.target.value }))}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
      />
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-2">
          <label className="cursor-pointer">
            <input 
              type="file" 
              className="hidden" 
              onChange={handleFileUpload}
            />
            <PaperclipIcon size={18} />
          </label>
          <label className="cursor-pointer">
            <input 
              type="file" 
              className="hidden" 
              accept="image/*"
              onChange={handleFileUpload}
            />
            <Image size={18} />
          </label>
        </div>
        {mediaFile && (
          <div className="flex items-center bg-gray-100 rounded px-2 py-1">
            <FileText size={16} className="mr-2" />
            <span className="text-sm">{mediaFile.name}</span>
            <button onClick={() => setMediaFile(null)} className="ml-2">
              <X size={16} />
            </button>
          </div>
        )}
        <button
          className={`
            bg-blue-600 
            text-white 
            px-4 
            py-2 
            rounded 
            ${(!message.content && !mediaFile) || message.sending 
              ? 'opacity-50 cursor-not-allowed' 
              : 'hover:bg-blue-700'
            }
          `}
          onClick={sendMessage}
          disabled={(!message.content && !mediaFile) || message.sending}
        >
          {message.sending ? 'Envoi...' : <><Send className="inline-block mr-1" size={16} /> Envoyer</>}
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
