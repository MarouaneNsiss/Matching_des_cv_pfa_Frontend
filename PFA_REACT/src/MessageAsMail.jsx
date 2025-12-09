import React, { useState, useEffect } from 'react';
import api from './axiosInstance';
import Sidebar from './components/Dashboard_Components/Sidebar';
import NavbarTop from './components/Dashboard_Components/NavbarTop';
import Swal from 'sweetalert2';

const MessageAsMail = () => {
  // State management
  const [view, setView] = useState('inbox'); // inbox, sent, compose, detail
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const loggedInUser = { id: Number(localStorage.getItem("id")) };
  const mainContentMargin = showSidebar ? '250px' : '60px';
  const mainContentWidth = showSidebar ? 'calc(100% - 250px)' : 'calc(100% - 60px)';
  const [newMessage, setNewMessage] = useState({
    content: '',
    objet: '',
    receiverId: '',
    files: [],
    isSeen:false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const userId = loggedInUser.id;
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const userRole=localStorage.getItem("role");
  console.log(userRole);
  // Fetch users for recipient selection
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        let response;
  
        if (userRole === 'Recruteur') {
          response = await api.get('/api/v1/users/beneficiaires');
        } else if (userRole === 'Benificiare') {
          response = await api.get('/api/v1/users/recruteurs');
        } else {
          console.warn("Rôle non reconnu :", userRole);
          return;
        }
        console.log(response.data);
        const filtered = response.data.filter(user => user.id !== userId);
        setUsers(filtered);
      } catch (err) {
        console.error("Échec de la récupération des utilisateurs", err);
      }
    };
  
    fetchUsers();
  }, [userId, userRole]);
  

  // Fetch messages based on view (inbox or sent)
  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      setError(null);
      try {
        let endpoint = '';
        if (view === 'inbox') {
          endpoint = `/api/v1/messagesAsMail/received/${userId}`;
        } else if (view === 'sent') {
          endpoint = `/api/v1/messagesAsMail/sent/${userId}`;
        } else {
          return;
        }
        
        const response = await api.get(endpoint);
        setMessages(response.data);
      } catch (err) {
        setError("Failed to fetch messages");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (view === 'inbox' || view === 'sent') {
      fetchMessages();
    }
  }, [view, userId]);

  // Delete selected messages
  const handleDeleteMessages = async () => {
    if (selectedMessages.length === 0) return;
  
    const result = await Swal.fire({
      title: "Confirmer la suppression",
      text: "Voulez-vous vraiment supprimer les messages sélectionnés ?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Supprimer",
      cancelButtonText: "Annuler",
    });
  
    if (!result.isConfirmed) return;
  
    setLoading(true);
    try {
      await Promise.all(
        selectedMessages.map(id => api.delete(`/api/v1/messagesAsMail/${id}`))
      );
  
      setMessages(messages.filter(message => !selectedMessages.includes(message.id)));
      setSelectedMessages([]);
    } catch (err) {
      setError("Échec de la suppression des messages");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
    // Delete  message
    const DeleteMessage = async (id) => {
      if (!id) return;    
      const result = await Swal.fire({
        title: "Confirmer la suppression",
        text: "Voulez-vous vraiment supprimer ce message  ?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Supprimer",
        cancelButtonText: "Annuler",
      });
    
      if (!result.isConfirmed) return;
    
      setLoading(true);
      try {
        await 
           api.delete(`/api/v1/messagesAsMail/${id}`);
        
      } catch (err) {
        setError("Échec de la suppression du message");
        console.error(err);
      } finally {
        setLoading(false);
        setView('sent');
      }
    };
  
  

  // Mark messages as read/unread
  const handleMarkAsRead = async (read = true) => {
    if (selectedMessages.length === 0) return;
    
    setLoading(true);
    try {
      await Promise.all(selectedMessages.map(id => 
        api.patch(`/api/v1/messagesAsMail/seen/${id}`)
      ));
      
      // Update message state
      setMessages(messages.map(message => {
        if (selectedMessages.includes(message.id)) {
          return { ...message, isSeen: read };
        }
        return message;
      }));
    } catch (err) {
      setError(`Failed to mark messages as ${read ? 'read' : 'unread'}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch message details
  const fetchMessageDetails = async (messageId) => {
    setLoading(true);
    try {
      const response = await api.get(`/api/v1/messagesAsMail/${messageId}`);
      setSelectedMessage(response.data);
      
      // If message is from inbox and not seen, mark as seen
      if (view === 'inbox' && !response.data.isSeen) {
        await api.patch(`/api/v1/messagesAsMail/seen/${messageId}`);
        // Update the messages list to reflect the seen status
        setMessages(messages.map(msg => 
          msg.id === messageId ? { ...msg, isSeen: true } : msg
        ));
      }
      
      setView('detail');
    } catch (err) {
      setError("Failed to fetch message details");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes for new message
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewMessage({
      ...newMessage,
      [name]: value
    });
    
    if (name === 'receiver') {
      setSearchQuery(value);
      setShowUserDropdown(true);
    }
  };

  // Select a recipient from dropdown
  const selectRecipient = (user) => {
    setNewMessage({
      ...newMessage,
      receiverId: user.id
    });
    setSearchQuery(`${user.prenom} ${user.nom} (${user.email})`);
    setShowUserDropdown(false);
  };

  // Handle file attachments
  const handleFileChange = (e) => {
    setNewMessage({
      ...newMessage,
      files: Array.from(e.target.files)
    });
  };

  // Send new message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('content', newMessage.content);
      formData.append('objet', newMessage.objet);
      formData.append('senderId', userId);
      formData.append('receiverId', newMessage.receiverId);
      
      newMessage.files.forEach(file => {
        formData.append('files', file);
      });
      
      await api.post('/api/v1/messagesAsMail', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Reset form and go back to inbox
      setNewMessage({
        content: '',
        objet: '',
        receiverId: '',
        files: []
      });
      setSearchQuery('');
      setShowComposeModal(false);
      setView('sent');
      
      // Refresh sent messages
      const response = await api.get(`/api/v1/messagesAsMail/sent/${userId}`);
      setMessages(response.data);
    } catch (err) {
      setError("Failed to send message");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle message selection
  const toggleMessageSelection = (messageId) => {
    if (selectedMessages.includes(messageId)) {
      setSelectedMessages(selectedMessages.filter(id => id !== messageId));
    } else {
      setSelectedMessages([...selectedMessages, messageId]);
    }
  };

  // Select/deselect all messages
  const toggleSelectAll = () => {
    if (selectedMessages.length === messages.length) {
      setSelectedMessages([]);
    } else {
      setSelectedMessages(messages.map(message => message.id));
    }
  };

  // Calculate time display for messages (2m, 5h, etc.)
  const getTimeDisplay = (dateString) => {
    const now = new Date();
    const messageDate = new Date(dateString);
    const diffMs = now - messageDate;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) {
      return `${diffMins}m`;
    } else {
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) {
        return `${diffHours}h`;
      } else {
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays}d`;
      }
    }
  };

  // Format date for detailed view
  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Filter messages by search term
  const filteredMessages = messages.filter(message => {
    const searchTerm = searchQuery.toLowerCase();
    const senderInfo = `${message.sender?.prenom || ''} ${message.sender?.nom || ''} ${message.sender?.email || ''}`.toLowerCase();
    const recipientInfo = `${message.recipient?.prenom || ''} ${message.recipient?.nom || ''} ${message.recipient?.email || ''}`.toLowerCase();
    const content = `${message.objet || ''} ${message.content || ''}`.toLowerCase();
    
    return senderInfo.includes(searchTerm) || 
           recipientInfo.includes(searchTerm) || 
           content.includes(searchTerm);
  });

  // Sidebar menu component
  const EmailSidebar = () => (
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
        </li>
        <li 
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

  // Message list component
  const MessageList = ({ messages }) => (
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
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
                      {view === 'inbox' 
                        ? message.sender?.email
                        : message.recipient?.email}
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
console.log(view);
  // Message detail component
  const MessageDetail = ({ message }) => (
    <div className="bg-white rounded-lg shadow p-6 mr-4 mt-4">
      
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">{message.objet}</h2>
        <button 
          className="text-gray-600 hover:text-gray-800"
          onClick={() => setView(view === 'inbox' ? 'inbox' : 'sent')}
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
                  ...newMessage,
                  receiverId: message.sender.id,
                  objet: `Re: ${message.objet}`
                });
                setSearchQuery(`${message.sender.prenom} ${message.sender.nom} (${message.sender.email})`);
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
            
                // Si le nom du fichier est disponible, déterminer l'extension du fichier
                const fileExtension = file.name.split('.').pop(); // Récupérer l'extension du fichier à partir du nom
                link.download = `${file.name || 'document'}`; // Utiliser le nom du fichier ou 'document' par défaut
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

  // Compose modal component
  const ComposeModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-auto">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-medium">Compose Message</h2>
          <button 
            onClick={() => setShowComposeModal(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSendMessage} className="p-4">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">
              To:
            </label>
            <div className="relative">
            <input
  type="text"
  name="receiver"
  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
  placeholder="Search for a recipient..."
  value={searchQuery}
  onChange={(e) => {
    setSearchQuery(e.target.value);
    setShowUserDropdown(true);
  }}
  autoComplete="off"
  required
/>
              {showUserDropdown && searchQuery && (
                <div className="absolute left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                  {users
                    .filter(user => 
                      `${user.prenom} ${user.nom} ${user.email}`.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map(user => (
                      <div
                        key={user.id}
                        className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                        onClick={() => selectRecipient(user)}
                      >
                        <div className="font-medium">{user.prenom} {user.nom}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    ))}
                  {users.filter(user => 
                    `${user.prenom} ${user.nom} ${user.email}`.toLowerCase().includes(searchQuery.toLowerCase())
                  ).length === 0 && (
                    <div className="px-3 py-2 text-gray-500">No users found</div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Subject:
            </label>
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
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Message:
            </label>
            <textarea
              name="content"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[200px]"
              value={newMessage.content}
              onChange={handleInputChange}
              required
            ></textarea>
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Attachments:
            </label>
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

  // Main component return
  return (
    <div className="dashboard-container d-flex">
    <Sidebar showSidebar={showSidebar} />
    <div
      className="main-content"
      style={{ 
        marginLeft: mainContentMargin, 
        width: mainContentWidth, 
        transition: 'margin-left 0.3s ease-in-out, width 0.3s ease-in-out' 
      }}
    >
      <NavbarTop toggleSidebar={() => setShowSidebar(!showSidebar)} />

          <div className="flex gap-4">
            <div className="w-64">
              <EmailSidebar />
            </div>
            
            <div className="flex-1">
              {loading && <div className="text-center p-4">Loading...</div>}
              {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
              
              {view === 'inbox' && <MessageList messages={messages} />}
              {view === 'sent' && <MessageList messages={messages} />}
              {view === 'detail' && selectedMessage && <MessageDetail message={selectedMessage} />}
            </div>
          </div>
        </div>
        {showComposeModal && <ComposeModal />}
      </div>
  );
};

export default MessageAsMail;