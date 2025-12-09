import React from 'react';
import { ListGroup } from 'react-bootstrap';
import { Grid, Type, Lock, UserPlus } from 'react-feather';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = ({ showSidebar }) => {
  const location = useLocation(); // Get current path
  const currentPath = location.pathname;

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
            to="/Respo_generale/Dashboard_respo_G"
            action
            active={currentPath.includes('dashboard')}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center px-0'} py-2 border-0 rounded`}
          >
            <Grid size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span>Dashboard</span>}
          </ListGroup.Item>

         

          {/* benificiaire */}
          <ListGroup.Item
            as={Link}
            to="/Respo_generale/Benificiaire_platforme"
            action
            active={currentPath.includes('Benificiare_centre')}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center'} py-2 border-0`}
          >
            <Lock size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span> Les bénificiaires</span>}
          </ListGroup.Item>

          {/* Profil */}
          <ListGroup.Item
            as={Link}
            to="/Respo_generale/Recruteur_platforme"
            action
            active={currentPath.includes('Recruteur')}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center'} py-2 border-0`}
          >
            <UserPlus size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span> Les recruteurs</span>}
          </ListGroup.Item>
          {/* centre */}
          <ListGroup.Item
            as={Link}
            to="/Respo_generale/creer_centre"
            action
            active={currentPath.includes('Benificiare_centre')}
            className={`d-flex ${showSidebar ? 'align-items-center px-3' : 'justify-content-center'} py-2 border-0`}
          >
            <Lock size={18} className={showSidebar ? "me-2" : ""} />
            {showSidebar && <span> nouveau centre</span>}
          </ListGroup.Item>
        </ListGroup>
      </div>
    </div>
  );
};

export default Sidebar;