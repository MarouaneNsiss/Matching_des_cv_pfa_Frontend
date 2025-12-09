import React from 'react';
import { ListGroup } from 'react-bootstrap';
import { Grid, Type, Lock, UserPlus ,Mail} from 'react-feather';
import { Link, useLocation } from 'react-router-dom';
import { LogOut  } from 'lucide-react'; // Import de l'icône
import useLogout from "../../hooks/useLogout";
import Swal from 'sweetalert2';

const Sidebar = ({ showSidebar }) => {
  const location = useLocation(); // Get current path
  const currentPath = location.pathname;
  const logout = useLogout();

  const handleLogout = () => {
    Swal.fire({
      title: 'Se déconnecter ?',
      text: 'Vous allez être déconnecté de votre session.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, se déconnecter',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        logout(); // Exécute la déconnexion uniquement si l'utilisateur confirme
        Swal.fire({
          title: 'Déconnecté',
          text: 'Vous avez été déconnecté avec succès.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  };
  return (
    <div
      className="bg-white shadow-sm"
      style={{
        width: showSidebar ? '250px' : '60px', // Adjust sidebar width based on showSidebar state
        height: '100vh',
        position: 'fixed',
        top: '0', // Position the sidebar below the fixed navbar
        left: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        transition: 'width 0.3s ease-in-out',
        zIndex: 1000
      }}
    >
       <div className="d-flex align-items-center justify-content-between p-3 border-bottom" style={{ height: '56px' }}>
        <div className="d-flex align-items-center">
          <div
            style={{
              backgroundColor: '#1E88E5',
              width: 30,
              height: 30,
              borderRadius: 4,
            }}
            className="d-flex justify-content-center align-items-center"
          >
            <div
              style={{
                width: 15,
                height: 15,
                backgroundColor: 'white',
                transform: 'rotate(45deg)',
              }}
            />
          </div>
          {showSidebar && <h4 className="mb-0 ms-2">Web4Jobs</h4>}
        </div>
      </div>

      <div className={showSidebar ? "px-3 py-2" : "px-0 py-2 text-center"}>
        <ListGroup variant="flush">
          {/* Dashboard */}
          <ListGroup.Item
            as={Link}
            to="dashboard"  // Relative path
            action
            active={currentPath.includes('dashboard')}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center px-0'} py-2 border-0 rounded`}
          >
            <Grid size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span>Dashboard</span>}
          </ListGroup.Item>

          {/* Offres */}
          <ListGroup.Item
            as={Link}
            to="offres"  // Relative path
            action
            active={currentPath === '/Recruteur/offres'}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center'} py-2 border-0 rounded`}
          >
            <Type size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span>Créer une offres</span>}
          </ListGroup.Item>

          {/* Candidatures */}
          <ListGroup.Item
            as={Link}
            to="/Recruteur/offres_publiés"  // Relative path
            action
            active={currentPath === '/Recruteur/offres_publiés'}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center'} py-2 border-0 rounded`}
          >
            <Lock size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span>Consulter mes offres</span>}
          </ListGroup.Item>

          {/* Profil */}
          <ListGroup.Item
            as={Link}
            to="profil"  // Relative path
            action
            active={currentPath.includes('profil')}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center'} py-2 border-0 rounded`}
          >
            <UserPlus size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span>Profil</span>}
          </ListGroup.Item>
          {/* Mail */}
          <ListGroup.Item
            as={Link}
            to="/Recruteur/Mail"
            action
            active={currentPath === '/Recruteur/Mail'}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center'} py-2 border-0 rounded`}
          >
            <Mail size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span>Mail</span>}
          </ListGroup.Item>
          {/* Logout */}
<ListGroup.Item
   action
   onClick={handleLogout}
   className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center'} py-2 border-0 rounded text-danger`}
>
  <LogOut  size={18} className={showSidebar ? "me-2" : ""} />
  {showSidebar && <span>Se déconnecter</span>}
</ListGroup.Item>
        </ListGroup>
      </div>
    </div>
  );
};

export default Sidebar;
