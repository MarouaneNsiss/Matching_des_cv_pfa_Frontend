import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../Components/Dashboard_Component_Recr/NavbarTop';
import Sidebar from '../Components/Dashboard_Component_Recr/Sidebar';

const Recruteur_layout = () => {
  const [showSidebar, setShowSidebar] = useState(true);
  
  // Calcul dynamique des dimensions en fonction de l'état de la sidebar
  const mainContentMargin = showSidebar ? '250px' : '60px';
  const mainContentWidth = showSidebar ? 'calc(100% - 250px)' : 'calc(100% - 60px)';
  
  return (
    <div className="dashboard-container d-flex" style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Sidebar fixe avec position fixed pour qu'elle commence au top */}
      <Sidebar 
        showSidebar={showSidebar}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          zIndex: 1000
        }}
      />
      
      {/* Zone de contenu principal qui s'ajuste */}
      <div
        className="main-content"
        style={{
          marginLeft: mainContentMargin,
          width: mainContentWidth,
          transition: 'margin-left 0.3s ease-in-out, width 0.3s ease-in-out',
          minHeight: '100vh'
        }}
      >
        {/* Navbar fixe - now passing showSidebar state */}
        <Navbar
          toggleSidebar={() => setShowSidebar(!showSidebar)}
          showSidebar={showSidebar}
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 900,
            marginLeft: 0
          }}
        />
        
        {/* Zone où le contenu change (via Outlet de React Router) */}
        <div className="p-4" style={{ marginTop: '27px', minHeight: 'calc(100vh - 70px)' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default Recruteur_layout;
