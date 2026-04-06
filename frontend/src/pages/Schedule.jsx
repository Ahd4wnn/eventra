import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { postScheduleItem, updateScheduleItem, deleteScheduleItem } from '../api';
import { Plus, Save, X, Trash2, Pencil, Mic, CalendarDays } from 'lucide-react';

export default function Schedule() {
  const { schedule, refreshSchedule } = useContext(AppContext);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ title: '', start_time: '', end_time: '', speaker: '', description: '' });
  const [error, setError] = useState('');

  const handleOpenAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({ title: '', start_time: '', end_time: '', speaker: '', description: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (item) => {
    setIsAdding(false);
    setEditingId(item.id);
    setFormData({ title: item.title, start_time: item.start_time, end_time: item.end_time || '', speaker: item.speaker || '', description: item.description || '' });
  };

  const handleSave = async () => {
    if (!formData.title || !formData.start_time) {
      setError('Title and Start Time are required.');
      return;
    }
    setError('');
    
    // add an arbitrary order_index, e.g. based on length + 1
    const payload = { ...formData, order_index: schedule.length + 1 };
    
    try {
      if (isAdding) {
        await postScheduleItem(payload);
      } else if (editingId) {
        await updateScheduleItem(editingId, payload);
      }
      await refreshSchedule();
      setIsAdding(false);
      setEditingId(null);
    } catch (e) {
      setError('Failed to save session.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this session?")) {
      try {
        await deleteScheduleItem(id);
        await refreshSchedule();
      } catch (e) {
        console.error("Failed to delete", e);
      }
    }
  };

  const renderForm = () => (
    <div className="card animate-in" style={{
      borderLeft: '4px solid var(--accent)',
      background: 'var(--accent-light)',
      marginBottom: '24px'
    }}>
      <div className="section-label" style={{ marginBottom: '16px' }}>
        {isAdding ? "NEW SESSION" : "EDIT SESSION"}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div style={{ gridColumn: 'span 2' }}>
          <input className="input" placeholder="Session title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
        </div>
        <div>
          <input className="input" type="time" value={formData.start_time} onChange={e => setFormData({...formData, start_time: e.target.value})} />
        </div>
        <div>
          <input className="input" type="time" value={formData.end_time} onChange={e => setFormData({...formData, end_time: e.target.value})} />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <input className="input" placeholder="Speaker name (optional)" value={formData.speaker} onChange={e => setFormData({...formData, speaker: e.target.value})} />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <textarea className="input" rows={3} placeholder="Brief description..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        </div>
      </div>
      {error && <div style={{ color: 'var(--danger)', fontSize: '13px', marginTop: '8px' }}>{error}</div>}
      <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
        <button className="btn btn-primary" onClick={handleSave}><Save size={16} /> Save Session</button>
        <button className="btn btn-ghost" onClick={() => { setIsAdding(false); setEditingId(null); setError(''); }}><X size={16} /> Cancel</button>
      </div>
    </div>
  );

  const sortedSchedule = [...schedule].sort((a,b) => a.order_index - b.order_index);

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Event Schedule</h1>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {schedule.length} sessions planned
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} /> Add Session
        </button>
      </div>

      {/* 2. Add Session Form */}
      {isAdding && renderForm()}

      {/* 3. Schedule Timeline */}
      {sortedSchedule.length === 0 && !isAdding ? (
        <div className="card animate-in" style={{ padding: '80px 40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <CalendarDays size={56} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <div style={{ fontSize: '18px', fontWeight: 700 }}>No sessions yet</div>
          <div style={{ color: 'var(--text-secondary)', marginTop: '4px', marginBottom: '24px' }}>Add your first session to get started</div>
          <button className="btn btn-primary" onClick={handleOpenAdd}><Plus size={18} /> Add Session</button>
        </div>
      ) : (
        <div style={{ position: 'relative', paddingLeft: '32px' }}>
          <div style={{
            position: 'absolute',
            left: '10px', top: 0, bottom: 0,
            width: '2px',
            background: 'var(--border)'
          }}></div>

          {sortedSchedule.map((item, index) => {
            if (editingId === item.id) {
              return (
                <div key={item.id} style={{ position: 'relative', marginBottom: '24px' }}>
                  <div style={{
                    position: 'absolute', left: '-27px', top: '18px', width: '14px', height: '14px',
                    background: 'var(--accent)', border: '2px solid var(--border)'
                  }}></div>
                  {renderForm()}
                </div>
              );
            }

            return (
              <div key={item.id} className="animate-in" style={{ position: 'relative', marginBottom: '24px', animationDelay: `${index * 0.05}s`, animationFillMode: 'both' }}>
                <div style={{
                  position: 'absolute', left: '-27px', top: '18px', width: '14px', height: '14px',
                  background: 'var(--accent)', border: '2px solid var(--border)', zIndex: 1
                }}></div>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{
                    background: 'var(--surface-2)', borderBottom: '2px solid var(--border)',
                    padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700 }}>
                        {item.start_time} &rarr; {item.end_time || 'TBD'}
                      </span>
                      {index === 0 && <span className="badge badge-accent">OPENING</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-ghost" style={{ padding: '6px' }} onClick={() => handleOpenEdit(item)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost" style={{ padding: '6px', color: 'var(--danger)' }} onClick={() => handleDelete(item.id)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <div style={{ padding: '20px' }}>
                    <div style={{ fontSize: '18px', fontWeight: 700 }}>{item.title}</div>
                    {item.speaker && (
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', margin: '6px 0' }}>
                        <Mic size={14} color="var(--accent)" />
                        <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{item.speaker}</span>
                      </div>
                    )}
                    <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: item.speaker ? 0 : '6px' }}>
                      {item.description}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
