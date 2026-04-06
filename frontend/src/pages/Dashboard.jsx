import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { Users, UserCheck, Clock, Megaphone, CalendarDays, MapPin, Mic } from 'lucide-react';

import timeAgo from '../utils/timeAgo';

// Animate numbers from 0 to target
function AnimatedNumber({ value }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value, 10) || 0;
    if (start === end) {
      setCount(end);
      return;
    }

    const duration = 1000;
    const incrementTime = 50;
    const steps = Math.max(1, Math.floor(duration / incrementTime));
    const increment = Math.ceil((end - start) / steps);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value]);

  return <>{count}</>;
}

export default function Dashboard() {
  const { guestStats, announcements, schedule, settings } = useContext(AppContext);
  const [dashOffset, setDashOffset] = useState(301.59); // 2 * pi * 48 ~ 301.59
  
  const eventName = settings?.event_name || 'Profile Forge';
  const eventDate = settings?.event_date || 'TBD';
  const eventVenue = settings?.event_venue || 'TBD';
  
  const total = guestStats?.total || 0;
  const checkedIn = guestStats?.checked_in || 0;
  const pending = guestStats?.pending || 0;
  
  const percentage = total === 0 ? 0 : (checkedIn / total) * 100;
  
  useEffect(() => {
    // 2 * pi * radius (48) = 301.59
    const circumference = 301.59;
    const offset = circumference - (percentage / 100) * circumference;
    // Small timeout to allow CSS transition to apply on mount
    const timer = setTimeout(() => {
      setDashOffset(offset);
    }, 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Hero Banner */}
      <div className="card" style={{
        background: 'var(--accent)',
        color: 'white',
        borderColor: 'var(--accent-dark)',
        boxShadow: 'var(--shadow-lg)',
        padding: '32px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', opacity: 0.75 }}>
            NOW MANAGING
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '36px', fontWeight: 700, marginTop: '4px', marginBottom: '12px' }}>
            {eventName}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.85, display: 'flex', gap: '16px', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CalendarDays size={16} /> {eventDate}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={16} /> {eventVenue}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', opacity: 0.75, marginBottom: '8px' }}>
            ATTENDANCE PULSE
          </div>
          <div style={{ position: 'relative', width: '120px', height: '120px' }}>
            <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="60" cy="60" r="48"
                fill="none"
                stroke="white"
                strokeWidth="8"
                opacity="0.2"
              />
              <circle
                cx="60" cy="60" r="48"
                fill="none"
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="301.59"
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            </svg>
            <div style={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '28px', fontWeight: 700, lineHeight: 1 }}>
                <AnimatedNumber value={checkedIn} />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', opacity: 0.7, marginTop: '4px' }}>
                / {total}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Stat Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        
        {/* Card 1 */}
        <div className="card" style={{ padding: '20px 24px', transition: 'var(--transition)' }} 
             onMouseEnter={(e) => { e.currentTarget.style.transform = 'translate(-2px, -2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
             onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
        >
          <div className="section-label" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            Total Registered <Users size={20} color="var(--accent)" />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '40px', fontWeight: 700, lineHeight: 1, margin: '8px 0 4px' }}>
            <AnimatedNumber value={total} />
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Total Registered</div>
        </div>

        {/* Card 2 */}
        <div className="card" style={{ padding: '20px 24px', transition: 'var(--transition)' }}
             onMouseEnter={(e) => { e.currentTarget.style.transform = 'translate(-2px, -2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
             onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
        >
          <div className="section-label" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            Checked In <UserCheck size={20} color="var(--success)" />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '40px', fontWeight: 700, lineHeight: 1, margin: '8px 0 4px', color: 'var(--success)' }}>
            <AnimatedNumber value={checkedIn} />
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Checked In</div>
        </div>

        {/* Card 3 */}
        <div className="card" style={{ padding: '20px 24px', transition: 'var(--transition)' }}
             onMouseEnter={(e) => { e.currentTarget.style.transform = 'translate(-2px, -2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
             onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
        >
          <div className="section-label" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            Pending <Clock size={20} color="var(--warning)" />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '40px', fontWeight: 700, lineHeight: 1, margin: '8px 0 4px', color: 'var(--warning)' }}>
            <AnimatedNumber value={pending} />
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Awaiting Check-in</div>
        </div>

        {/* Card 4 */}
        <div className="card" style={{ padding: '20px 24px', transition: 'var(--transition)' }}
             onMouseEnter={(e) => { e.currentTarget.style.transform = 'translate(-2px, -2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
             onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
        >
          <div className="section-label" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            Announcements <Megaphone size={20} color="var(--accent)" />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '40px', fontWeight: 700, lineHeight: 1, margin: '8px 0 4px' }}>
            <AnimatedNumber value={announcements?.length || 0} />
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Announcements</div>
        </div>

      </div>

      {/* 3. Bottom Two-Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '24px' }}>
        
        {/* LEFT - Schedule */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div className="section-label">COMING UP</div>
            <Link to="/schedule" style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent)', fontWeight: 700 }}>
              View all &rarr;
            </Link>
          </div>

          {!schedule || schedule.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0', fontSize: '14px' }}>
              No schedule items yet
            </div>
          ) : (
            <div>
              {schedule.slice(0, 2).map((item, idx, arr) => (
                <div key={item.id} style={{
                  display: 'flex', gap: '16px', padding: '16px 0',
                  borderBottom: idx === arr.length - 1 ? 'none' : '2px solid var(--surface-2)'
                }}>
                  <div style={{
                    background: 'var(--surface-2)',
                    border: '2px solid var(--border)',
                    padding: '8px 12px',
                    textAlign: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    minWidth: '72px',
                    boxShadow: '2px 2px 0 var(--border)',
                    display: 'flex', flexDirection: 'column', justifyContent: 'center'
                  }}>
                    <div style={{ fontWeight: 700 }}>{item.start_time}</div>
                    <div style={{ opacity: 0.6, fontSize: '10px', marginTop: '2px' }}>{item.end_time}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '15px', fontWeight: 600 }}>{item.title}</div>
                    {item.speaker && (
                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', margin: '4px 0' }}>
                        <Mic size={12} /> {item.speaker}
                      </div>
                    )}
                    <div style={{
                      fontSize: '12px', color: 'var(--text-muted)',
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                    }}>
                      {item.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT - Announcements */}
        <div className="card">
          <div className="section-label" style={{ marginBottom: '16px' }}>LATEST UPDATES</div>

          {!announcements || announcements.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0', fontSize: '14px' }}>
              No announcements yet
            </div>
          ) : (
            <div>
              {announcements.slice(0, 3).map((a, idx) => (
                <div key={a.id} style={{
                  padding: '12px 0',
                  borderBottom: idx === (announcements.length > 3 ? 2 : announcements.length - 1) ? 'none' : '2px solid var(--surface-2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    {a.pinned && (
                      <span className="badge badge-accent">📌 PINNED</span>
                    )}
                    <div style={{ fontSize: '14px', fontWeight: 600 }}>{a.title}</div>
                  </div>
                  <div style={{
                    fontSize: '13px', color: 'var(--text-secondary)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    marginBottom: '6px'
                  }}>
                    {a.body}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                    {timeAgo(a.created_at)}
                  </div>
                </div>
              ))}
              <div style={{ marginTop: '16px', textAlign: 'center' }}>
                <Link to="/announcements" style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent)', fontWeight: 700 }}>
                  See all &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
