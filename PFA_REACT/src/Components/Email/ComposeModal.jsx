import React, { useState, useEffect } from 'react';

const ComposeModal = ({
  newMessage,
  setNewMessage,
  showUserDropdown,
  setShowUserDropdown,
  users,
  selectRecipient,
  handleInputChange,
  handleFileChange,
  handleSendMessage,
  setShowComposeModal,
  loading,
}) => {
  const [recipientQuery, setRecipientQuery] = useState(''); // Local state for ComposeModal

  // Pre-fill recipientQuery with receiverName when replying
  useEffect(() => {
    if (newMessage.receiverName) {
      setRecipientQuery(newMessage.receiverName);
      setShowUserDropdown(false); // Hide dropdown since recipient is pre-selected
    } else {
      setRecipientQuery(''); // Clear when not replying
    }
  }, [newMessage.receiverName, setShowUserDropdown]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-auto">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-medium">Compose Message</h2>
          <button
            onClick={() =>{ setShowComposeModal(false);
              setNewMessage({ receiverId: null, receiverName: '', content: '', objet: '', files: [] });// Reset newMessage state
            }}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSendMessage} className="p-4">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">To:</label>
            <div className="relative">
              <input
                type="text"
                name="receiver"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search for a recipient..."
                value={recipientQuery}
                onChange={(e) => {
                  setRecipientQuery(e.target.value);
                  setShowUserDropdown(true);
                  // Clear receiverId if user modifies the input
                  if (newMessage.receiverId) {
                    setNewMessage({ ...newMessage, receiverId: null, receiverName: '' });
                  }
                }}
                autoComplete="off"
                required
              />
              {showUserDropdown && recipientQuery && !newMessage.receiverId && (
                <div className="absolute left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                  {users
                    .filter((user) =>
                      `${user.prenom} ${user.nom} ${user.email}`.toLowerCase().includes(recipientQuery.toLowerCase())
                    )
                    .map((user) => (
                      <div
                        key={user.id}
                        className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                        onClick={() => {
                          selectRecipient(user);
                          setRecipientQuery(`${user.prenom} ${user.nom}`);
                          setShowUserDropdown(false);
                        }}
                      >
                        <div className="font-medium">{user.prenom} {user.nom}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    ))}
                  {users.filter((user) =>
                    `${user.prenom} ${user.nom} ${user.email}`.toLowerCase().includes(recipientQuery.toLowerCase())
                  ).length === 0 && (
                    <div className="px-3 py-2 text-gray-500">No users found</div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">Subject:</label>
            <input
              type="text"
              name="objet"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={newMessage.objet}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">Message:</label>
            <textarea
              name="content"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[200px]"
              value={newMessage.content}
              onChange={handleInputChange}
              required
            ></textarea>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">Attachments:</label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {newMessage.files.length > 0 && (
              <div className="mt-2 text-sm text-gray-500">
                {newMessage.files.length} file(s) selected
              </div>
            )}
          </div>
          <div className="flex justify-end space-x-2 mt-6">
            <button
              type="button"
              onClick={() => setShowComposeModal(false)}
              className="px-4 py-2 border rounded-lg hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ComposeModal;