import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Components/Dashboard_Components/Sidebar';
import Navbar from '../Components/Dashboard_Components/NavbarTop';
const Benif_layout = () => {
  const [showSidebar, setShowSidebar] = useState(true);

  const toggleSidebar = () => {
    setShowSidebar(prevState => !prevState);
  };

  return (
    <div className="container-fluid p-0">
      {/* Navbar and Sidebar are part of the layout, not the Dashboard */}
      <Navbar toggleSidebar={toggleSidebar} />
      <div className="row no-gutters">
        {/* Sidebar */}
        <div
          className={`col-auto ${showSidebar ? 'col-md-2' : 'col-md-1'} bg-light d-flex flex-column align-items-start p-0`}
          style={{ transition: 'width 0.3s ease' }}
        >
          <Sidebar showSidebar={showSidebar} />
        </div>

        {/* Main content area */}
        <div
          className={`col ${showSidebar ? 'col-md-10' : 'col-md-11'} p-3`}
          style={{ transition: 'margin-left 0.3s ease' }}
        >
          <div className="content-area">
            <Outlet /> {/* Dynamically renders the nested routes here */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Benif_layout;
