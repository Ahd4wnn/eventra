import React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const routeTitles = {
  '/': 'Dashboard',
  '/guests': 'Guests',
  '/schedule': 'Schedule',
  '/announcements': 'Announcements',
  '/register': 'Register',
  '/admin': 'Admin'
};

export default function Layout({ children }) {
  const location = useLocation();
  const title = routeTitles[location.pathname] || 'Eventra';

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div style={{ 
        marginLeft: 'var(--sidebar-width)', 
        width: 'calc(100% - var(--sidebar-width))',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh'
      }}>
        <Navbar title={title} />
        <main style={{ 
          padding: '32px', 
          minHeight: 'calc(100vh - var(--navbar-height))'
        }}>
          {children}
        </main>
      </div>
    </div>
  );
}
