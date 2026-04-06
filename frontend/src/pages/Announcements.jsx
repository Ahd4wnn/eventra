import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { postAnnouncement, deleteAnnouncement, pinAnnouncement } from '../api';
import { Pin, PinOff, Trash2, Send, Clock } from 'lucide-react';
import timeAgo from '../utils/timeAgo';

export default function Announcements() {
  const { announcements, refreshAnnouncements } = useContext(AppContext);
  const [formData, setFormData] = useState({ title: '', body: '' });
  const [error, setError] = useState('');

  const handlePost = async () => {
    if (!formData.title || !formData.body) {
      setError('Title and body are required.');
      return;
    }
    setError('');
    try {
      await postAnnouncement({ ...formData, pinned: false });
      await refreshAnnouncements();
      setFormData({ title: '', body: '' });
    } catch (e) {
      setError('Failed to post announcement.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this announcement?")) {
      await deleteAnnouncement(id);
      await refreshAnnouncements();
    }
  };

  const handlePin = async (id) => {
    await pinAnnouncement(id);
    await refreshAnnouncements();
  };

  const pinnedAds = announcements.filter(a => a.pinned);
  
  const renderCard = (a, idx) => {
    const isPinned = a.pinned;
    return (
      <div key={a.id} className="card animate-in" style={{
        marginBottom: '16px',
        padding: '20px',
        borderLeft: isPinned ? '4px solid var(--accent)' : '2px solid var(--border)',
        background: isPinned ? 'var(--accent-light)' : 'var(--surface)',
        transition: 'var(--transition)',
        animationDelay: `${idx * 0.06}s`,
        animationFillMode: 'both'
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translate(-2px, -2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            {isPinned && <span className="badge badge-accent" style={{ marginBottom: '8px' }}>📌 Pinned</span>}
            <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>{a.title}</div>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="btn btn-ghost" style={{ padding: '6px' }} onClick={() => handlePin(a.id)}>
              {isPinned ? <PinOff size={14} /> : <Pin size={14} />}
            </button>
            <button className="btn btn-ghost" style={{ padding: '6px', color: 'var(--danger)' }} onClick={() => handleDelete(a.id)}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '12px' }}>
          {a.body}
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Clock size={12} color="var(--text-muted)" />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
            {timeAgo(a.created_at)}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in" style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px' }}>
      
      {/* LEFT COLUMN - Feed */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Announcements</h1>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {announcements.length} posts
          </div>
        </div>

        {pinnedAds.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <div className="section-label" style={{ marginBottom: '16px' }}>📌 PINNED</div>
            {pinnedAds.map((a, idx) => renderCard(a, idx))}
          </div>
        )}

        <div>
          <div className="section-label" style={{ marginBottom: '16px' }}>ALL UPDATES</div>
          {announcements.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No announcements posted yet.</div>
          ) : (
            announcements.map((a, idx) => renderCard(a, idx))
          )}
        </div>
      </div>

      {/* RIGHT COLUMN - Compose */}
      <div>
        <div className="card animate-in" style={{ position: 'sticky', top: '100px', borderLeft: '4px solid var(--accent)' }}>
          <div className="section-label">BROADCAST</div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Post an update to all attendees
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            <input 
              className="input" 
              placeholder="Announcement title" 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
            />
            <div>
              <textarea 
                className="input" 
                rows={5} 
                placeholder="Write your update here... Keep it clear and direct." 
                value={formData.body} 
                onChange={e => setFormData({...formData, body: e.target.value})}
                maxLength={500}
              />
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'right', marginTop: '4px' }}>
                {formData.body.length} / 500
              </div>
            </div>
            {error && <div style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</div>}

            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handlePost}>
                <Send size={16} /> Post Now
              </button>
              {(formData.title || formData.body) && (
                <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setFormData({title:'', body:''}); setError(''); }}>
                  Clear
                </button>
              )}
            </div>
          </div>

          {(formData.title || formData.body) && (
             <div style={{ borderTop: '2px dashed var(--border)', paddingTop: '16px', marginTop: '16px', animation: 'fadeInUp 0.2s ease forwards' }}>
               <div className="section-label" style={{ marginBottom: '8px' }}>PREVIEW</div>
               <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>{formData.title || 'Untitled'}</div>
               <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.65, wordWrap: 'break-word', whiteSpace: 'pre-line' }}>
                 {formData.body || 'No content...'}
               </div>
               <div style={{ fontStyle: 'italic', fontSize: '11px', color: 'var(--text-muted)', marginTop: '12px' }}>
                 This is how your post will appear
               </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
