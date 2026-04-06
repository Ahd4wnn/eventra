import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { checkinGuest } from '../api';
import { RefreshCw, Search, Users, LogIn, Undo2, Loader2 } from 'lucide-react';

import timeAgo from '../utils/timeAgo';

export default function Guests() {
  const { guests, refreshGuests, guestStats, setGuests, setGuestStats } = useContext(AppContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // "all" | "checked_in" | "pending"
  const [loadingId, setLoadingId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const interval = setInterval(refreshGuests, 15000);
    return () => clearInterval(interval);
  }, [refreshGuests]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshGuests();
    setIsRefreshing(false);
  };

  const handleCheckInToggle = async (guest) => {
    setLoadingId(guest.id);
    
    // Optimistic cache update
    const previousGuests = [...guests];
    const previousStats = { ...guestStats };
    const updatedStatus = !guest.checked_in;
    
    setGuests(guests.map(g => g.id === guest.id ? { ...g, checked_in: updatedStatus } : g));
    setGuestStats({
      total: previousStats.total,
      checked_in: previousStats.checked_in + (updatedStatus ? 1 : -1),
      pending: previousStats.pending + (updatedStatus ? -1 : 1)
    });

    try {
      await checkinGuest(guest.id);
      await refreshGuests();
    } catch (error) {
      console.error("Failed to toggle check-in", error);
      // Revert if API fails
      setGuests(previousGuests);
      setGuestStats(previousStats);
    } finally {
      setLoadingId(null);
    }
  };

  const filteredGuests = guests
    .filter(g => {
      if (filterStatus === 'checked_in') return g.checked_in;
      if (filterStatus === 'pending') return !g.checked_in;
      return true;
    })
    .filter(g => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      const name = g.registration?.name?.toLowerCase() || '';
      const regNo = g.registration?.register_no?.toLowerCase() || '';
      return name.includes(q) || regNo.includes(q);
    });

  const total = guestStats?.total || 0;
  const checkedIn = guestStats?.checked_in || 0;
  const pending = guestStats?.pending || 0;

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Page Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Check-in Board</h1>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {total} registered &middot; {checkedIn} checked in
          </div>
        </div>
        <button 
          className="btn btn-ghost" 
          onClick={handleRefresh}
          style={{ padding: '8px' }}
        >
          <RefreshCw size={20} className={isRefreshing ? 'spinning' : ''} />
          <style>{`
            @keyframes spin { to { transform: rotate(360deg); } }
            .spinning { animation: spin 0.6s linear infinite; }
          `}</style>
        </button>
      </div>

      {/* 2. Filter + Search Bar */}
      <div className="card" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ display: 'flex', border: '2px solid var(--border)', background: 'var(--surface-2)' }}>
          {[
            { id: 'all', label: 'All', count: total },
            { id: 'checked_in', label: 'Checked In', count: checkedIn },
            { id: 'pending', label: 'Pending', count: pending }
          ].map(tab => {
            const isActive = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                style={{
                  background: isActive ? 'var(--accent)' : 'transparent',
                  color: isActive ? 'white' : 'inherit',
                  border: 'none',
                  boxShadow: isActive ? 'var(--shadow)' : 'none',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  padding: '7px 14px',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                  outline: 'none',
                  fontWeight: 600
                }}
              >
                {tab.label} ({tab.count})
              </button>
            )
          })}
        </div>

        <div style={{ flex: 1, position: 'relative', maxWidth: '320px', marginLeft: 'auto' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input"
            placeholder="Search by name or reg. no..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '38px' }}
          />
        </div>
      </div>

      {/* 3. Stats Strip */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <div style={{ background: 'var(--surface)', border: '2px solid var(--border)', padding: '8px 16px', display: 'flex', gap: '8px', alignItems: 'center', boxShadow: '2px 2px 0 var(--border)' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>CHECKED IN: {checkedIn}</span>
        </div>
        <div style={{ background: 'var(--surface)', border: '2px solid var(--border)', padding: '8px 16px', display: 'flex', gap: '8px', alignItems: 'center', boxShadow: '2px 2px 0 var(--border)' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--warning)' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>PENDING: {pending}</span>
        </div>
        <div style={{ background: 'var(--surface)', border: '2px solid var(--border)', padding: '8px 16px', display: 'flex', gap: '8px', alignItems: 'center', boxShadow: '2px 2px 0 var(--border)' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>TOTAL: {total}</span>
        </div>
      </div>

      {/* 4. Guest Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '40px 1.5fr 1fr 1fr 120px 100px 100px', background: 'var(--surface-2)', borderBottom: '2px solid var(--border)' }}>
          <div className="section-label" style={{ padding: '12px 16px' }}>#</div>
          <div className="section-label" style={{ padding: '12px 16px' }}>NAME</div>
          <div className="section-label" style={{ padding: '12px 16px' }}>REG. NO.</div>
          <div className="section-label" style={{ padding: '12px 16px' }}>PROGRAMME</div>
          <div className="section-label" style={{ padding: '12px 16px' }}>TICKET</div>
          <div className="section-label" style={{ padding: '12px 16px' }}>STATUS</div>
          <div className="section-label" style={{ padding: '12px 16px' }}>ACTION</div>
        </div>

        {filteredGuests.length === 0 ? (
          <div style={{ padding: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
            <div style={{ fontSize: '16px', fontWeight: 600 }}>No guests found</div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Try adjusting your search or filter
            </div>
          </div>
        ) : (
          filteredGuests.map((guest, index) => {
            const isLoading = loadingId === guest.id;
            const reg = guest.registration || {};
            const isEven = index % 2 !== 0;
            return (
              <div 
                key={guest.id} 
                className="animate-in"
                style={{
                  display: 'grid', 
                  gridTemplateColumns: '40px 1.5fr 1fr 1fr 120px 100px 100px', 
                  alignItems: 'center',
                  padding: '14px 16px',
                  borderBottom: '2px solid var(--surface-2)',
                  background: isEven ? 'rgba(239, 239, 237, 0.4)' : 'transparent',
                  animationDelay: `${index * 0.04}s`,
                  animationFillMode: 'both',
                  transition: 'background 0.15s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--accent-light)'}
                onMouseLeave={(e) => e.currentTarget.style.background = isEven ? 'rgba(239, 239, 237, 0.4)' : 'transparent'}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-muted)' }}>
                  {index + 1}
                </div>
                
                <div style={{ paddingRight: '12px' }}>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{reg.name || 'Unknown'}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {timeAgo(reg.registered_at)}
                  </div>
                </div>

                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
                  {reg.register_no}
                </div>

                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {reg.programme}
                </div>

                <div>
                  <div style={{
                    fontFamily: 'var(--font-mono)', fontSize: '12px',
                    background: 'var(--surface-2)', border: '1.5px solid var(--border)',
                    padding: '3px 8px', display: 'inline-block', borderRadius: '2px'
                  }}>
                    {reg.ticket_code || 'N/A'}
                  </div>
                </div>

                <div>
                  {guest.checked_in ? (
                    <span className="badge badge-success">&checked; In</span>
                  ) : (
                    <span className="badge badge-danger">&#x25CB; Pending</span>
                  )}
                </div>

                <div>
                  <button 
                    className={guest.checked_in ? "btn" : "btn btn-primary"}
                    disabled={isLoading}
                    onClick={() => handleCheckInToggle(guest)}
                    style={{
                      padding: '6px 12px',
                      fontSize: '12px',
                      opacity: guest.checked_in && !isLoading ? 0.7 : 1,
                      minWidth: '94px',
                      justifyContent: 'center'
                    }}
                  >
                    {isLoading ? (
                      <Loader2 size={14} className="spinning" />
                    ) : guest.checked_in ? (
                      <><Undo2 size={14} /> Undo</>
                    ) : (
                      <><LogIn size={14} /> Check In</>
                    )}
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
