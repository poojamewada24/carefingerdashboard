import { useState } from 'react';
import Sidebar from './sidebar.jsx';
import Header from './Header.jsx';
import { Outlet } from 'react-router-dom';
import './AdminLayout.css';

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="admin-layout">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      
      <div className={`main-content ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <Header toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        
        <div className="content-area">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
