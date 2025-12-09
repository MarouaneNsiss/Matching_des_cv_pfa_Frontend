import React from 'react';
import { Navbar, Container, Nav, Form, InputGroup, Button } from 'react-bootstrap';
import { Home, ChevronRight, Menu, Bell, Settings } from 'react-feather';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const NavbarTop = ({ toggleSidebar , showSidebar }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const { auth } = useAuth();
  const prenom = auth?.prenom;
  const nom = auth?.nom;

  // Récupérer la dernière partie de l'URL pour l'afficher
  const pathName = currentPath === '/' ? 'Accueil' : currentPath.split('/').filter(Boolean).join(' › ');

  // Capitaliser la première lettre du nom de la page
  const formattedPath = pathName.charAt(0).toUpperCase() + pathName.slice(1);

  // Margin dynamique selon l’état de la sidebar
  const navbarMarginLeft = showSidebar ? '250px' : '60px';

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

        <div className="d-flex align-items-center">
          <Bell size={20} className="me-3" />

          {/* Icône Administration */}
          <Link to="/admin" className="d-flex align-items-center text-decoration-none me-3">
            <Settings size={20} />
            <span className="ms-1 d-none d-md-inline">Administration</span>
          </Link>

          <Link to="/benif_profil" className="d-flex align-items-center text-decoration-none">
            <img src="https://via.placeholder.com/32" alt="User" className="rounded-circle" width="32" height="32" />
          </Link>
          <span className="ms-2 d-none d-md-inline">{prenom} {nom}</span>
        </div>
      </Container>
    </Navbar>
  );
};

export default NavbarTop;
