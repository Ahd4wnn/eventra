import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarDays, Megaphone, UserPlus, Settings } from 'lucide-react';
import { AppContext } from '../context/AppContext';

export default function Sidebar() {
  const { guestStats, settings } = useContext(AppContext);
  const eventName = settings?.event_name || "Profile Forge";
  const { checked_in, total } = guestStats;

  const links = [
    { to: "/", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
    { to: "/guests", icon: <Users size={18} />, label: "Guests" },
    { to: "/schedule", icon: <CalendarDays size={18} />, label: "Schedule" },
    { to: "/announcements", icon: <Megaphone size={18} />, label: "Announcements" },
    { to: "/register", icon: <UserPlus size={18} />, label: "Register" },
    { to: "/admin", icon: <Settings size={18} />, label: "Admin" },
  ];

  return (
    <aside style={{
      position: 'fixed',
      left: 0,
      top: 0,
      width: 'var(--sidebar-width)',
      height: '100vh',
      background: 'var(--surface)',
      borderRight: '2px solid var(--border)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        padding: '20px',
        borderBottom: '2px solid var(--border)'
      }}>
        <div style={{
          border: '2px solid var(--border)',
          boxShadow: 'var(--shadow)',
          padding: '12px 16px',
          margin: '16px 0',
          borderRadius: 'var(--radius)',
          background: 'var(--surface)'
        }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '22px', fontWeight: 700 }}>EVENTRA</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '4px' }}>
            {eventName}
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '16px 0', overflowY: 'auto' }}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={{
        marginTop: 'auto',
        borderTop: '2px solid var(--border)',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--success)',
            animation: 'pulse-dot 2s infinite'
          }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent)', fontWeight: 700 }}>LIVE</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)' }}>
          {checked_in} / {total} checked in
        </div>
      </div>
    </aside>
  );
}
