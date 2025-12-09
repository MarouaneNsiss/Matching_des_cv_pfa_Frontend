import React from 'react';

const MessageDetail = ({ message, view, setView, setShowComposeModal, setNewMessage, formatDate, DeleteMessage }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6 mr-4 mt-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">{message.objet}</h2>
        <button
          className="text-gray-600 hover:text-gray-800"
          onClick={() => setView(view === 'inbox' ? 'sent' : 'inbox')}
        >
          ← Back
        </button>
      </div>
      <div className="mb-7 p-4 bg-gray-50 rounded-lg">
        <div className="flex justify-between">
          <div>
            <div><strong>From:</strong> {message.sender.prenom} {message.sender.nom} ({message.sender.email})</div>
            <div><strong>To:</strong> {message.recipient.prenom} {message.recipient.nom} ({message.recipient.email})</div>
            <div className="mt-1 text-sm text-gray-500">
              {formatDate(message.createdDate)}
            </div>
          </div>
          <div className="flex space-x-2">
          <button
  className="text-gray-500 hover:text-gray-700"
  title="Reply"
  onClick={() => {
    setNewMessage({
      receiverId: message.sender.id,
      receiverName: `${message.sender.prenom} ${message.sender.nom} ${message.sender.email}`, // Add this
      objet: `Re: ${message.objet}`,
      content: '',
      files: [],
    });
    setShowComposeModal(true);
  }}
>
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
  </svg>
</button>
            <button
              className="text-gray-500 hover:text-gray-700"
              title="Forward"

            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
            <button
              className="text-gray-500 hover:text-gray-700"
              title="Delete"
              onClick={() => DeleteMessage(message.id)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div className="my-8 whitespace-pre-wrap">
        {message.content}
      </div>
      {message.pieceJointes && message.pieceJointes.length > 0 && (
        <div className="mt-6 border-t pt-4">
          <div className="font-medium mb-2">Attachments ({message.pieceJointes.length})</div>
          <div className="flex flex-wrap gap-3">
            {message.pieceJointes.map((file, index) => (
              <a
                onClick={() => {
                  const byteCharacters = atob(file.media);
                  const byteNumbers = new Array(byteCharacters.length);
                  for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                  }
                  const byteArray = new Uint8Array(byteNumbers);
                  const blob = new Blob([byteArray]);
                  const link = document.createElement('a');
                  link.href = URL.createObjectURL(blob);
                  const fileExtension = file.name.split('.').pop();
                  link.download = `${file.name || 'document'}`;
                  link.click();
                }}
                className="text-blue-500 hover:underline"
                key={index}
              >
                <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                <div>
                  <div className="text-sm text-blue-600">{file.name}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageDetail;