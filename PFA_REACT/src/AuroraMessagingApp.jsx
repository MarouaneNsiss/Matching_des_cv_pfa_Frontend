import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, PaperclipIcon, Image, MessageSquare, FileText, Check, CheckCheck, X } from 'lucide-react';
import api from './axiosInstance';
import { format } from 'date-fns';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import Swal from 'sweetalert2';
import Sidebar from './components/Dashboard_Components/Sidebar';
import NavbarTop from './components/Dashboard_Components/NavbarTop';

export default function AuroraMessagingApp() {
  const [message, setMessage] = useState({ 
    content: '', 
    senderId: null, 
    receiverId: null, 
    type: 'TEXT', 
    chatId: null ,
    //sending:'',
  });
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [currentChatMessages, setCurrentChatMessages] = useState([]);
  const [currentReceiver, setCurrentReceiver] = useState(null);
  const [mediaFile, setMediaFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const stompClientRef = useRef(null);
  const [fullScreenImage, setFullScreenImage] = useState(null);
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const loggedInUser = { id: Number(localStorage.getItem("id")) };
  const accessToken = localStorage.getItem("accessToken");
  const mainContentMargin = showSidebar ? '250px' : '60px';
  const mainContentWidth = showSidebar ? 'calc(100% - 250px)' : 'calc(100% - 60px)';

  // Convert file to base64
  const toBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = error => reject(error);
    });
  };
// Fonction pour ouvrir l'image dans une modale

const handleImageClick = (image) => {
  setSelectedImage(image);
  setShowImageModal(true);
};

const handleCloseModal = () => {
  setShowImageModal(false);
  setSelectedImage(null);
};
  useEffect(() => {
    const userId = loggedInUser.id;
    if (!userId || !accessToken) {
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
      webSocketFactory: () => sock,  // Pass SockJS connection as WebSocket factory
      connectHeaders: {
        'Authorization': `Bearer ${accessToken}`,
      },
      debug: function (str) {
        console.log('STOMP: ' + str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });
  
    // Handle connection
    socketClient.onConnect = () => {
      console.log('Connected to WebSocket');
  
      // Subscribe to user-specific chat topic
      const subUrl = `/user/${userId}/chat`;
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
              api.patch(`/api/v1/messages?chat-id=${notification.chatId}`);
            }
  
            // Update chat list to show new message
            fetchChats();
            break;
            case 'DELETE_MESSAGE':
              // Supprimer le message du chat en temps réel
              if (currentChatId && currentChatId === notification.chatId) {
                setCurrentChatMessages(prev => prev.filter(msg => msg.id !== notification.messageId));
              }
              break;
        
              case 'SEEN':
                // Si l'utilisateur connecté est l'expéditeur, et qu'il regarde le bon chat
                if (currentChatId && currentChatId === notification.chatId && notification.receiverId === userId) {
                  setCurrentChatMessages(prev =>
                    prev.map(msg =>
                      msg.senderId === userId ? { ...msg, state: 'SEEN' } : msg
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
  }, [loggedInUser.id, accessToken, currentChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentChatMessages]);

  

  const fetchChats = async () => {
    try {
      const res = await api.get('/api/v1/chats');
      setChats(res.data);
    } catch (err) {
      console.error('Error fetching chats:', err);
    }
  };
      // Delete  message
      const DeleteMessage = async (id) => {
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
          // Suppression du message côté serveur
          await api.delete(`/api/v1/messages?message_id=${id}&chat-id=${currentChatId}`);      
          // Mettre à jour l'interface en supprimant le message localement
          setCurrentChatMessages(prev => prev.filter(msg => msg.id !== id));
      
          // Mettre à jour les messages (envoi de notification via WebSocket)
          fetchMessages(currentChatId);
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
        
  useEffect(() => { fetchChats(); }, [loggedInUser.id]);

  const fetchMessages = async (chatId) => {
    try {
      const res = await api.get(`/api/v1/messages/chat/${chatId}`);
      setCurrentChatMessages(res.data);
      await api.patch(`/api/v1/messages?chat-id=${chatId}`);
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const getReceiverId = () => {
    const chat = chats.find(c => c.id === currentChatId);
    return chat?.senderId === loggedInUser.id ? chat.receiverId : chat.senderId;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMediaFile(file);
    }
  };

  const sendMessage = async () => {
    if (!currentChatId || (!message.content && !mediaFile)) return;
    const senderId = loggedInUser.id;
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
        
        await api.post('/api/v1/messages', msgData);
        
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
        
        await api.post('/api/v1/messages/upload-media', form, {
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
          // Ensure sending state is reset even if there's an error
    setMessage(prev => ({ ...prev, sending: false }));

    }
  };

  const handleChatSelect = async (chatId, receiver) => {
    setCurrentChatId(chatId);
    setCurrentReceiver(receiver);
    setMessage(prev => ({ 
      ...prev, 
      chatId, 
      receiverId: receiver.id, 
      senderId: loggedInUser.id 
    }));
    await fetchMessages(chatId);
  };

  const filteredChats = chats.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        <div className="p-4" style={{ height: 'calc(100vh - 70px)', overflow: 'hidden' }}>
          <div className="h-full w-full flex border rounded-lg overflow-hidden">
            {/* Chat List Section */}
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
                  className={`p-3 rounded cursor-pointer hover:bg-gray-100 flex items-center ${chat.id === currentChatId ? 'bg-blue-50' : ''}`}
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

            {/* Chat Messages Section */}
            <div className="w-2/3 flex flex-col justify-between">
              {currentChatId ? (
                <>
                  <div className="border-b px-4 py-2 font-semibold bg-gray-100 flex items-center">
                    <div className="relative w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center mr-3">
                      <span className="font-bold text-lg">
                        {currentReceiver?.name && currentReceiver.name.charAt(0).toUpperCase()}
                      </span>
                      {onlineUsers.includes(currentReceiver?.id) && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                      )}
                    </div>
                    {currentReceiver?.name}
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-white">
                    {currentChatMessages.map((msg, i) => {
                      const isMe = msg.senderId === loggedInUser.id;
                      return (
                        <div 
                          key={i} 
                          className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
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
        className="text-gray-500 hover:text-gray-700 ml-2 "
        title="Delete"
        onClick={() => DeleteMessage(msg.id)}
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
      onClick={() => handleImageClick(`data:image/jpeg;base64,${msg.media}`)}
    />
    {isMe && (
      <button 
        className="absolute top-2 right-2 text-white bg-black bg-opacity-50 rounded-full p-1"
        title="Delete"
        onClick={() => DeleteMessage(msg.id)}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
</svg>
      </button>
    )}
  </div>
)}

                             {showImageModal && selectedImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-10 flex justify-center items-center z-50"
          onClick={handleCloseModal}
        >
          <div className="relative max-w-4xl w-full flex justify-center">
            <img 
              src={selectedImage} 
              alt="image en grand" 
              className="max-w-full max-h-screen rounded-lg shadow-2xl"
            />
            <button 
              className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-md hover:bg-gray-200"
              onClick={handleCloseModal}
            >
              <X size={24} />
            </button>
          </div>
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
        className="absolute top-2  right-2 text-gray-500 hover:text-gray-700"
        title="Delete"
        onClick={() => DeleteMessage(msg.id)}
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
        onClick={() => DeleteMessage(msg.id)}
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
                    })}
                    <div ref={messagesEndRef} />
                  </div>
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
  disabled={(!message.content && !mediaFile)  || message.sending}
>
  {message.sending ? 'Envoi...' : <><Send className="inline-block mr-1" size={16} /> Envoyer</>}
</button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center flex-1 text-gray-400">
                  <MessageSquare size={40} className="mr-2" /> Sélectionnez une conversation
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}