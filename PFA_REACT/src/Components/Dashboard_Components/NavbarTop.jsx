import { Navbar, Container, Button } from 'react-bootstrap';
import React, { useEffect, useState } from 'react';
import { Home, ChevronRight, Menu, Bell } from 'react-feather';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { FaUserCircle } from 'react-icons/fa';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const NavbarTop = ({ toggleSidebar, showSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate(); // POUR NAVIGUER
  const currentPath = location.pathname;

  const { auth } = useAuth();
  const prenom = auth?.prenom;
  const nom = auth?.nom;

  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const pathName = currentPath === '/' ? 'Accueil' : currentPath.split('/').filter(Boolean).join(' › ');
  const formattedPath = pathName.charAt(0).toUpperCase() + pathName.slice(1);

  const navbarMarginLeft = showSidebar ? '250px' : '60px';

  useEffect(() => {
    const socket = new SockJS('http://localhost:8080/ws'); // adapte ton url
    const stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        // Ecoute pour nouvelle offre
        stompClient.subscribe('/topic/offres', (message) => {
          const body = JSON.parse(message.body);
          console.log("i am here ");
          console.log("body",body);
          setNotifications(prev => [...prev, { type: 'offre', data: body }]);
        });

        // Ecoute pour mise à jour de candidature
        stompClient.subscribe(`/user/${auth?.id}/queue/candidatures`, (message) => {
          const body = JSON.parse(message.body);
          setNotifications(prev => [...prev, { type: 'candidature', data: body }]);
        });
      },
    });

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [auth?.id]);

  const handleToggleDropdown = () => {
    setShowDropdown(prev => !prev);
  };

  const handleNotificationClick = (notification) => {
    if (notification.type === 'offre') {
      console.log("i am here 2");
      console.log("notification",notification);
      const offreId = notification.data.offreId;
      navigate(`/beneficiary/offre-details/${offreId}`);
    } else if (notification.type === 'candidature') {
      const candidatureId = notification.data.candidatureId;
      navigate("/candidatures");

    }
    setShowDropdown(false); // Fermer le menu après clic
  };
// Fonction de formatage de date
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  
  try {
    const date = new Date(dateStr);
    
    // Vérifier si c'est aujourd'hui
    const today = new Date();
    const isToday = today.toDateString() === date.toDateString();
    
    if (isToday) {
      // Format: 11:19
      return date.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else {
      // Format: 30/04/2025 11:19
      return date.toLocaleDateString('fr-FR', { 
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }) + ' ' + date.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
  } catch (error) {
    console.error('Erreur de formatage de date:', error);
    return dateStr; // Retour de la chaîne originale en cas d'erreur
  }
};
  return (
    <Navbar 
      bg="white" 
      className="shadow-sm py-0 fixed-top" 
      style={{ 
        minHeight: '56px', 
        zIndex: '1050',
        marginLeft: navbarMarginLeft,
        transition: 'margin-left 0.3s ease-in-out'
      }}
    >
      <Container fluid className="px-4">
        <div className="d-flex align-items-center">
          <Button variant="light" className="border-0 me-2 p-0" onClick={toggleSidebar}>
            <Menu size={20} />
          </Button>
          <div className="px-2 d-flex align-items-center text-muted">
            <Home size={16} className="me-1" />
            <span>Home</span>
            {currentPath !== '/' && (
              <>
                <ChevronRight size={16} className="mx-1" />
                <span className="text-dark fw-medium">{formattedPath}</span>
              </>
            )}
          </div>
        </div>

        <div className="d-flex align-items-center position-relative">
          <div className="position-relative me-3">
            <Button variant="link" className="p-0 position-relative" onClick={handleToggleDropdown}>
              <Bell size={20} />
              {notifications.length > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-5px',
                    right: '-5px',
                    backgroundColor: 'red',
                    color: 'white',
                    borderRadius: '50%',
                    padding: '2px 5px',
                    fontSize: '10px',
                  }}
                >
                  {notifications.length}
                </span>
              )}
            </Button>

            {showDropdown && (
              <div
                style={{
                  position: 'absolute',
                  top: '30px',
                  right: '0',
                  backgroundColor: 'white',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  width: '300px',
                  boxShadow: '0px 2px 8px rgba(0,0,0,0.1)',
                  zIndex: 2000,
                  overflow: 'hidden'
                }}
              >
                <div className="p-2 fw-bold border-bottom">Notifications</div>
                {notifications.length === 0 ? (
                  <div className="p-2 text-muted">Aucune notification</div>
                ) : (
                  notifications.slice().reverse().map((notif, index) => (
                    <div
                      key={index}
                      className="p-2 border-bottom hover-bg-light cursor-pointer"
                      onClick={() => handleNotificationClick(notif)}
                      style={{ cursor: 'pointer' }}
                    >
                      {notif.type === 'offre' ? (
                        <>📄 Nouvelle offre : {notif.data.entreprise} <small className="text-muted ms-1">
                        {formatDate(notif.data.creationDate)}
                      </small> </>
                      ) : (
                        <>✅ Candidature : {notif.data.offreTitle} [{notif.data.status}]</>
                      )}
                      
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <Link to="/beneficiary/profil" className="d-flex align-items-center text-decoration-none">
            <FaUserCircle className="text-gray-400 w-full h-full" size={28} />
          </Link>
          <span className="ms-2 d-none d-md-inline">{prenom} {nom}</span>
        </div>
      </Container>
    </Navbar>
  );
};

export default NavbarTop;  
