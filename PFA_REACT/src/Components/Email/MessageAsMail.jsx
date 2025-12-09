import React, { useState, useEffect } from 'react';
import api from '../../axiosInstance';
import Swal from 'sweetalert2';
import EmailSidebar from './EmailSidebar';
import MessageList from './MessageList';
import MessageDetail from './MessageDetail';
import ComposeModal from './ComposeModal';
import useAxiosPrivate from '../../hooks/useAxiosPrivate';
import useAuth from '../../hooks/useAuth';
import { useLocation } from 'react-router-dom';


const MessageAsMail1 = () => {
  // State management
  const [view, setView] = useState('inbox');
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const { auth } = useAuth();
  const privateAxios = useAxiosPrivate();
  const userRole = auth?.role; // Get the user's role
  const loggedInUser = auth?.id;
  const [newMessage, setNewMessage] = useState({
    content: '',
    objet: '',
    receiverId: '',
    receiverName: '', // Added for reply pre-fill
    receiverEmail: '', // Added for reply pre-fill
    files: [],
    isSeen: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const location = useLocation();

 // Vérifier si nous venons du tableau de bord avec un message à afficher
 useEffect(() => {

  if (location.state?.messageId && location.state?.showDetail) {
    // Récupérer le message du localStorage ou le charger via API
    const storedMessage = localStorage.getItem('selectedMessage');
    
    if (storedMessage) {
      const messageData = JSON.parse(storedMessage);
      setSelectedMessage(messageData);
      setView('detail');
      // Optionnel: Nettoyage du localStorage
      localStorage.removeItem('selectedMessage');
    } else {
      // Si pas dans le localStorage, charger depuis l'API
      fetchMessageDetails(location.state.messageId);
    }
  }
}, [location]);

  // Fetch users for recipient selection
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        let response;
        if (userRole === 'Recruteur') {
          response = await privateAxios.get('/api/v1/users/beneficiaires');
        } else if (userRole === 'Benificiare') {
          response = await privateAxios.get('/api/v1/users/recruteurs');
        } else {
          console.warn('Rôle non reconnu :', userRole);
          return;
        }
        const filtered = response.data.filter(user => user.id !== loggedInUser);
        setUsers(filtered);
      } catch (err) {
        console.error('Échec de la récupération des utilisateurs', err);
      }
    };
    fetchUsers();
  }, [loggedInUser, userRole, privateAxios]);

  // Fetch messages based on view
  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      setError(null);
      try {
        let endpoint = '';
        if (view === 'inbox') {
          endpoint = `/api/v1/messagesAsMail/received/${loggedInUser}`;
        } else if (view === 'sent') {
          endpoint = `/api/v1/messagesAsMail/sent/${loggedInUser}`;
        } else {
          return;
        }
        const response = await privateAxios.get(endpoint);
        setMessages(response.data);
      } catch (err) {
        setError('Failed to fetch messages');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (view === 'inbox' || view === 'sent') {
      fetchMessages();
    }
  }, [view, loggedInUser, privateAxios]);

  // Delete selected messages
  const handleDeleteMessages = async () => {
    if (selectedMessages.length === 0) return;
    const result = await Swal.fire({
      title: 'Confirmer la suppression',
      text: 'Voulez-vous vraiment supprimer les messages sélectionnés ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler',
    });
    if (!result.isConfirmed) return;
    setLoading(true);
    try {
      await Promise.all(
        selectedMessages.map(id => privateAxios.delete(`/api/v1/messagesAsMail/${id}`))
      );
      setMessages(messages.filter(message => !selectedMessages.includes(message.id)));
      setSelectedMessages([]);
    } catch (err) {
      setError('Échec de la suppression des messages');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Delete single message
  const DeleteMessage = async (id) => {
    if (!id) return;
    const result = await Swal.fire({
      title: 'Confirmer la suppression',
      text: 'Voulez-vous vraiment supprimer ce message ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler',
    });
    if (!result.isConfirmed) return;
    setLoading(true);
    try {
      await privateAxios.delete(`/api/v1/messagesAsMail/${id}`);
      setMessages(messages.filter(message => message.id !== id));
      setView('sent');
    } catch (err) {
      setError('Échec de la suppression du message');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Mark messages as read/unread
  const handleMarkAsRead = async (read = true) => {
    if (selectedMessages.length === 0) return;
    setLoading(true);
    try {
      await Promise.all(
        selectedMessages.map(id => privateAxios.patch(`/api/v1/messagesAsMail/seen/${id}`))
      );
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
      const response = await privateAxios.get(`/api/v1/messagesAsMail/${messageId}`);
      setSelectedMessage(response.data);
      if (view === 'inbox' && !response.data.isSeen) {
        await privateAxios.patch(`/api/v1/messagesAsMail/seen/${messageId}`);
      }
      setView('detail');
    } catch (err) {
      setError('Failed to fetch message details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewMessage({
      ...newMessage,
      [name]: value,
    });
  };

  // Select a recipient
  const selectRecipient = (user) => {
    setNewMessage({
      ...newMessage,
      receiverId: user.id,
      receiverName: `${user.prenom} ${user.nom}`,
      receiverEmail: user.email,
    });
    setShowUserDropdown(false);
  };

  // Handle file attachments
  const handleFileChange = (e) => {
    setNewMessage({
      ...newMessage,
      files: Array.from(e.target.files),
    });
  };

  // Send new message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.receiverId) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Veuillez sélectionner un destinataire.',
      });
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('content', newMessage.content);
      formData.append('objet', newMessage.objet);
      formData.append('senderId', loggedInUser);
      formData.append('receiverId', newMessage.receiverId);
      newMessage.files.forEach(file => {
        formData.append('files', file);
      });
      await privateAxios.post('/api/v1/messagesAsMail', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setNewMessage({
        content: '',
        objet: '',
        receiverId: '',
        receiverName: '',
        receiverEmail: '',
        files: [],
        isSeen: false,
      });
      setShowComposeModal(false);
      setView('sent');
      const response = await privateAxios.get(`/api/v1/messagesAsMail/sent/${loggedInUser}`);
      setMessages(response.data);
    } catch (err) {
      setError('Failed to send message');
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

  // Calculate time display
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
      minute: '2-digit',
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="dashboard-container">
      <div className="flex gap-4">
        <div className="w-64">
          <EmailSidebar
            setView={setView}
            setShowComposeModal={setShowComposeModal}
            messages={messages}
            view={view}
          />
        </div>
        <div className="flex-1">
          {loading && <div className="text-center p-4">Loading...</div>}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          {view === 'inbox' && (
            <MessageList
              messages={messages}
              view={view}
              selectedMessages={selectedMessages}
              toggleSelectAll={toggleSelectAll}
              toggleMessageSelection={toggleMessageSelection}
              handleDeleteMessages={handleDeleteMessages}
              handleMarkAsRead={handleMarkAsRead}
              fetchMessageDetails={fetchMessageDetails}
              getTimeDisplay={getTimeDisplay}
            />
          )}
          {view === 'sent' && (
            <MessageList
              messages={messages}
              view={view}
              selectedMessages={selectedMessages}
              toggleSelectAll={toggleSelectAll}
              toggleMessageSelection={toggleMessageSelection}
              handleDeleteMessages={handleDeleteMessages}
              handleMarkAsRead={handleMarkAsRead}
              fetchMessageDetails={fetchMessageDetails}
              getTimeDisplay={getTimeDisplay}
            />
          )}
          {view === 'detail' && selectedMessage && (
            <MessageDetail
              message={selectedMessage}
              view={view}
              setView={setView}
              setShowComposeModal={setShowComposeModal}
              setNewMessage={setNewMessage}
              formatDate={formatDate}
              DeleteMessage={DeleteMessage}
            />
          )}
        </div>
      </div>
      {showComposeModal && (
        <ComposeModal
          showComposeModal={showComposeModal}
          setShowComposeModal={setShowComposeModal}
          newMessage={newMessage}
          setNewMessage={setNewMessage}
          handleInputChange={handleInputChange}
          handleFileChange={handleFileChange}
          handleSendMessage={handleSendMessage}
          users={users}
          showUserDropdown={showUserDropdown}
          setShowUserDropdown={setShowUserDropdown}
          selectRecipient={selectRecipient}
          loading={loading}
        />
      )}
    </div>
  );
};

export default MessageAsMail1;