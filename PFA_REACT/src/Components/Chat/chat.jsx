// AuroraMessagingApp.jsx (Main Container)
import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import api from '../../axiosInstance';
import Sidebar from '../Dashboard_Components/Sidebar';
import NavbarTop from '../Dashboard_Components/NavbarTop';
import ChatList from './ChatList';
import MessageSection from './MessageSection';
import ImageModal from './ImageModal';
import Swal from 'sweetalert2';
import useAxiosPrivate from '../../hooks/useAxiosPrivate';
import useAuth from '../../hooks/useAuth';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

export default function Chat() {
  const [message, setMessage] = useState({ 
    content: '', 
    senderId: null, 
    receiverId: null, 
    type: 'TEXT', 
    chatId: null,
  });
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [currentChatMessages, setCurrentChatMessages] = useState([]);
  const [currentReceiver, setCurrentReceiver] = useState(null);
  const [mediaFile, setMediaFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  // Get chatId from URL parameters
  const { chatId } = useParams();
  
  const messagesEndRef = useRef(null);
  const {auth} = useAuth();
  const privateAxios = useAxiosPrivate();
  const loggedInUser = auth?.id;
  const accessToken = auth?.accessToken;

  // Handle the URL chatId parameter
  useEffect(() => {
    if (chatId && !isNaN(parseInt(chatId))) {
      const chatIdNumber = parseInt(chatId);
      setCurrentChatId(chatIdNumber);
    }
  }, [chatId]);

  // Convert file to base64
  const toBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = error => reject(error);
    });
  };

  const handleImageClick = (image) => {
    setSelectedImage(image);
    setShowImageModal(true);
  };

  const handleCloseModal = () => {
    setShowImageModal(false);
    setSelectedImage(null);
  };

  useEffect(() => {
    if (!loggedInUser || !accessToken) {
      console.warn('Cannot connect to WebSocket: no user ID or access token');
      return;
    }
  
    // Initialize WebSocket connection with SockJS
    const sock = new SockJS(`http://localhost:8080/ws`, null, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      }
    });
  
    // Create a STOMP client
    const socketClient = new Client({
      webSocketFactory: () => sock,
      connectHeaders: {
        'Authorization': `Bearer ${accessToken}`,
      },
      debug: function (str) {
        console.log('STOMP: ' + str);
      },
      reconnectDelay: 5000,
    });
  
    // Handle connection
    socketClient.onConnect = () => {
      console.log('Connected to WebSocket');
  
      // Subscribe to user-specific chat topic
      const subUrl = `/user/${loggedInUser}/queue/chat`;
      socketClient.subscribe(subUrl, (message) => {
        const notification = JSON.parse(message.body);
        console.log('Received notification:', notification);
  
        // Handle different notification types
        switch(notification.type) {
          case 'MESSAGE':
          case 'IMAGE':
          case 'DOCUMENT':
          case 'VIDEO':
            // If chat is currently selected, add message to current chat
            if (currentChatId && currentChatId === notification.chatId) {
              const newMessageObj = {
                id: notification.messageId,
                chatId: notification.chatId,
                content: notification.content,
                objet: notification.objet,
                senderId: notification.senderId,
                receiverId: notification.receiverId,
                type: notification.messageType,
                createdAt: new Date(),
                state: 'SENT',
                media: notification.media
              };
  
              setCurrentChatMessages(prev => [...prev, newMessageObj]);
              // Mark message as seen
              privateAxios.patch(`/api/v1/messages?chat-id=${notification.chatId}`);
            }
  
            // Update chat list to show new message
            fetchChats();
            break;
          case 'DELETE_MESSAGE':
            // Remove the message from the chat in real-time
            if (currentChatId && currentChatId === notification.chatId) {
              setCurrentChatMessages(prev => prev.filter(msg => msg.id !== notification.messageId));
            }
            fetchChats();
            break;
          case 'SEEN':
            // If the logged-in user is the sender and viewing the correct chat
            if (currentChatId && currentChatId === notification.chatId && notification.receiverId === loggedInUser) {
              setCurrentChatMessages(prev =>
                prev.map(msg =>
                  msg.senderId === loggedInUser ? { ...msg, state: 'SEEN' } : msg
                )
              );
            }
            break;
          default:
            break;
        }
      });
  
      // Handle STOMP errors
      socketClient.onStompError = (frame) => {
        console.error('STOMP error:', frame.headers['message']);
        console.error('Additional details:', frame.body);
      };
    };
  
    // Connect the STOMP client
    socketClient.activate();
  
    // Cleanup when the component unmounts
    return () => {
      if (socketClient) {
        socketClient.deactivate();
      }
    };
  }, [loggedInUser, accessToken, currentChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentChatMessages]);

  const fetchChats = async () => {
    try {
      const res = await privateAxios.get('/api/v1/chats');
      setChats(res.data);
    } catch (err) {
      console.error('Error fetching chats:', err);
    }
  };

  useEffect(() => { 
    fetchChats(); 
  }, [loggedInUser]);
  
  // Load chat when chat ID changes or chats are loaded
  useEffect(() => {
    if (chatId && chats.length > 0) {
      const selectedChatId = parseInt(chatId);
      const chat = chats.find(c => c.id === selectedChatId);
      if (chat) {
        const receiverId = chat.senderId === loggedInUser ? chat.receiverId : chat.senderId;
        const receiverObj = { 
          id: receiverId, 
          name: chat.name 
        };
        setCurrentReceiver(receiverObj);
        fetchMessages(selectedChatId);
        setMessage(prev => ({ 
          ...prev, 
          chatId: selectedChatId, 
          receiverId: receiverId, 
          senderId: loggedInUser
        }));
      }
    }
  }, [chatId, chats, loggedInUser]);
    
  const deleteMessage = async (id) => {
    if (!id) return;
    const result = await Swal.fire({
        title: "Confirmer la suppression",
        text: "Voulez-vous vraiment supprimer ce message ?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Supprimer",
        cancelButtonText: "Annuler",
      });
      if (!result.isConfirmed) return;

    try {
      // Delete message on server
      await privateAxios.delete(`/api/v1/messages?message_id=${id}&chat-id=${currentChatId}`);      
      // Update UI by removing the message locally
      setCurrentChatMessages(prev => prev.filter(msg => msg.id !== id));
      // Refresh messages
      fetchMessages(currentChatId);
      fetchChats();
    } catch (err) {
        console.error('Erreur lors de la suppression du message', err);
        Swal.fire({
          title: "Erreur",
          text: "Impossible de supprimer le message.",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
  };
     
  const fetchMessages = async (chatId) => {
    try {
      const res = await privateAxios.get(`/api/v1/messages/chat/${chatId}`);
      setCurrentChatMessages(res.data);
      const lastMessage = res.data[res.data.length - 1]; 

      if (lastMessage && lastMessage.senderId !== loggedInUser) {
        await privateAxios.patch(`/api/v1/messages?chat-id=${chatId}`);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const getReceiverId = () => {
    const chat = chats.find(c => c.id === currentChatId);
    return chat?.senderId === loggedInUser ? chat.receiverId : chat.senderId;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMediaFile(file);
    }
  };

  const sendMessage = async () => {
    if (!currentChatId || (!message.content && !mediaFile)) return;
    const senderId = loggedInUser;
    const receiverId = getReceiverId();
    
    try {
      setMessage(prev => ({ ...prev, sending: true }));

      if (message.content) {
        const msgData = { 
          ...message, 
          senderId, 
          receiverId, 
          chatId: currentChatId, 
          type: 'TEXT' 
        };
        
        await privateAxios.post('/api/v1/messages', msgData);
        
        setCurrentChatMessages(prev => [...prev, { 
          ...msgData, 
          createdAt: new Date(), 
          state: 'SENT' 
        }]);
      }
      
      if (mediaFile) {
        const form = new FormData();
        form.append('file', mediaFile);
        form.append('chat-id', currentChatId);
        form.append('sender-id', senderId);
        form.append('receiver-id', receiverId);
        
        const fileType = mediaFile.type.split('/')[0].toUpperCase();
        
        await privateAxios.post('/api/v1/messages/upload-media', form, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        const base64Media = await toBase64(mediaFile);
        
        setCurrentChatMessages(prev => [...prev, {
          type: fileType,
          senderId,
          receiverId,
          media: base64Media,
          createdAt: new Date(),
          state: 'SENT'
        }]);
        
        setMediaFile(null);
      }
      
      setMessage({ 
        content: '', 
        objet: '', 
        senderId, 
        receiverId, 
        type: 'TEXT', 
        chatId: currentChatId 
      });
      
      fetchChats();
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setMessage(prev => ({ ...prev, sending: false }));
    }
  };

  const handleChatSelect = (chatId, receiver) => {
    // Navigate to the chat URL instead of just changing state
    navigate(`/beneficiary/Chat/${chatId}`);
  };

  const filteredChats = chats.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalUnreadCount = chats.reduce((acc, chat) => acc + chat.unreadCount, 0);

  return (
        <div className="p-4" style={{ height: 'calc(100vh - 70px)', overflow: 'hidden' }}>
          <div className="h-full w-full flex border rounded-lg overflow-hidden">
            <ChatList 
              filteredChats={filteredChats}
              currentChatId={currentChatId}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onlineUsers={onlineUsers}
              handleChatSelect={handleChatSelect}
            />
            
            <MessageSection 
              currentChatId={currentChatId}
              currentReceiver={currentReceiver}
              onlineUsers={onlineUsers}
              currentChatMessages={currentChatMessages}
              loggedInUser={loggedInUser}
              deleteMessage={deleteMessage}
              handleImageClick={handleImageClick}
              messagesEndRef={messagesEndRef}
              message={message}
              setMessage={setMessage}
              mediaFile={mediaFile}
              setMediaFile={setMediaFile}
              handleFileUpload={handleFileUpload}
              sendMessage={sendMessage}
            />
            
            {showImageModal && selectedImage && (
              <ImageModal 
                image={selectedImage}
                onClose={handleCloseModal}
              />
            )}
          </div>
        </div>
  );
}