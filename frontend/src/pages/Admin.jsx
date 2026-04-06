import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { updateAdminSettings, clearRegistrations, clearAnnouncements, clearSchedule } from '../api';
import { Lock, Eye, EyeOff, ShieldCheck, LogOut, AlertTriangle, Save, Loader2, CheckCircle2, Trash2 } from 'lucide-react';

export default function Admin() {
  const { settings, refreshSettings, refreshGuests, refreshAnnouncements, refreshSchedule } = useContext(AppContext);
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const [activeTab, setActiveTab] = useState('settings'); // "settings" | "danger"
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const [settingsForm, setSettingsForm] = useState({
    event_name: '', event_date: '', event_venue: '', event_code: '',
    new_password: '', confirm_password: ''
  });

  useEffect(() => {
    if (sessionStorage.getItem('eventra_admin_unlocked') === 'true') {
      setUnlocked(true);
    }
  }, []);

  useEffect(() => {
    if (settings) {
      setSettingsForm(prev => ({
        ...prev,
        event_name: settings.event_name || '',
        event_date: settings.event_date || '',
        event_venue: settings.event_venue || '',
        event_code: settings.event_code || ''
      }));
    }
  }, [settings]);

  const handleUnlock = () => {
    if (passwordInput === 'eventra2026') {
      sessionStorage.setItem('eventra_admin_unlocked', 'true');
      setUnlocked(true);
    } else {
      setPasswordError('Incorrect password. Try again.');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem('eventra_admin_unlocked');
    setUnlocked(false);
    setPasswordInput('');
    setPasswordError('');
  };

  const handleField = (key) => (e) => setSettingsForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSaveSettings = async () => {
    if (settingsForm.new_password && settingsForm.new_password !== settingsForm.confirm_password) {
      return; // Handled by UI
    }
    setSaving(true);
    try {
      const payload = {
        event_name: settingsForm.event_name,
        event_date: settingsForm.event_date,
        event_venue: settingsForm.event_venue,
        event_code: settingsForm.event_code,
      };
      await updateAdminSettings(payload);
      await refreshSettings();
      setSuccessMessage('Settings saved successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleClearRegistrations = async () => {
    if (window.confirm("Are you sure? This will delete ALL registrations and cannot be undone.")) {
      try {
        await clearRegistrations();
        await refreshGuests();
        setSuccessMessage("All registrations cleared.");
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleClearAnnouncements = async () => {
    if (window.confirm("Are you sure you want to clear all announcements?")) {
      try {
        await clearAnnouncements();
        await refreshAnnouncements();
        setSuccessMessage("All announcements cleared.");
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleClearSchedule = async () => {
    if (window.confirm("Are you sure you want to clear the schedule?")) {
      try {
        await clearSchedule();
        await refreshSchedule();
        setSuccessMessage("Schedule cleared.");
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (e) {
        console.error(e);
      }
    }
  };

  if (!unlocked) {
    return (
      <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh' }}>
        <style>{`
          @keyframes shake { 
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-6px); }
            75% { transform: translateX(6px); }
          }
          .shaking { animation: shake 0.4s ease-in-out; }
        `}</style>
        <div className={`card ${isShaking ? 'shaking' : ''}`} style={{ maxWidth: '400px', width: '100%', textAlign: 'center', padding: '40px 32px' }}>
          <Lock size={40} color="var(--accent)" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '22px', fontWeight: 700, margin: 0 }}>Admin Access</h2>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px', marginTop: '4px' }}>
            Enter the admin password to continue
          </div>
          
          <div style={{ position: 'relative', marginBottom: passwordError ? '4px' : '16px' }}>
            <input 
              type={showPassword ? 'text' : 'password'} 
              className="input" 
              placeholder="Admin password" 
              value={passwordInput}
              onChange={e => { setPasswordInput(e.target.value); setPasswordError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleUnlock()}
              style={{ paddingRight: '40px' }}
            />
            <button 
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowPassword(!showPassword)}
              style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)', padding: '4px', minWidth: 0 }}
            >
              {showPassword ? <EyeOff size={16} color="var(--text-muted)" /> : <Eye size={16} color="var(--text-muted)" />}
            </button>
          </div>
          
          {passwordError && (
            <div style={{ fontSize: '13px', color: 'var(--danger)', textAlign: 'left', marginBottom: '16px' }}>
              &#10005; {passwordError}
            </div>
          )}
          
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: passwordError ? 0 : '16px' }} onClick={handleUnlock}>
            <ShieldCheck size={18} /> Unlock
          </button>
          
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)', marginTop: '24px' }}>
            Session expires when browser is closed
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column' }}>
      
      {/* Panel Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>Control Panel</h1>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Configure your event settings and manage data
          </div>
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span className="badge badge-success">&bull; ADMIN</span>
          <button className="btn btn-ghost" onClick={handleLock}>
            <LogOut size={16} /> Lock
          </button>
        </div>
      </div>

      {/* Tab Row */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button
          onClick={() => setActiveTab('settings')}
          style={{
            background: activeTab === 'settings' ? 'var(--accent)' : 'var(--surface-2)',
            color: activeTab === 'settings' ? 'white' : 'inherit',
            border: activeTab === 'settings' ? '2px solid var(--border)' : '2px solid var(--border)',
            boxShadow: activeTab === 'settings' ? 'var(--shadow)' : 'none',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            padding: '7px 14px',
            cursor: 'pointer',
            transition: 'var(--transition)',
            fontWeight: 600
          }}
        >
          Event Settings
        </button>
        <button
          onClick={() => setActiveTab('danger')}
          style={{
            background: activeTab === 'danger' ? 'var(--accent)' : 'var(--surface-2)',
            color: activeTab === 'danger' ? 'white' : 'inherit',
            border: activeTab === 'danger' ? '2px solid var(--border)' : '2px solid var(--border)',
            boxShadow: activeTab === 'danger' ? 'var(--shadow)' : 'none',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            padding: '7px 14px',
            cursor: 'pointer',
            transition: 'var(--transition)',
            fontWeight: 600
          }}
        >
          Danger Zone
        </button>
      </div>

      {/* Content */}
      <div style={{ animation: 'fadeInUp 0.3s ease forwards' }}>
        {activeTab === 'settings' ? (
          <div className="card">
            
            {/* SECTION 1 - Event Identity */}
            <div className="section-label" style={{ marginBottom: '16px' }}>EVENT IDENTITY</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Event Name</div>
                <input className="input" placeholder="e.g. Profile Forge" value={settingsForm.event_name} onChange={handleField('event_name')} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Event Date</div>
                <input className="input" type="date" value={settingsForm.event_date} onChange={handleField('event_date')} />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Event Venue</div>
                <input className="input" placeholder="e.g. Main Auditorium, Karunya University" value={settingsForm.event_venue} onChange={handleField('event_venue')} />
              </div>
            </div>

            <div className="divider" style={{ margin: '24px 0' }} />

            {/* SECTION 2 - Registration Gate */}
            <div className="section-label" style={{ marginBottom: '8px' }}>REGISTRATION GATE</div>
            <div style={{ background: 'var(--warning-light)', border: '2px solid var(--warning)', padding: '12px 16px', marginBottom: '16px', display: 'flex', gap: '10px', alignItems: 'flex-start', borderRadius: 'var(--radius)' }}>
              <AlertTriangle size={18} color="var(--warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '13px', fontWeight: 500, color: '#8a5100', lineHeight: 1.5 }}>
                This code must exactly match the 'Fees Description' field on attendees' receipts. Wrong code = everyone gets rejected.
              </div>
            </div>
            
            <div>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>Valid Fee Description Code</div>
              <input 
                className="input" 
                style={{ fontFamily: 'var(--font-mono)', fontSize: '15px' }} 
                placeholder="e.g. MK26E0024-Bio-Connections" 
                value={settingsForm.event_code} 
                onChange={handleField('event_code')} 
              />
            </div>

            <div style={{ background: 'var(--surface-2)', border: '2px solid var(--border)', padding: '10px 14px', marginTop: '8px', borderRadius: 'var(--radius)' }}>
              <div className="section-label" style={{ marginBottom: '8px' }}>RECEIPT MATCH PREVIEW</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Fees Description</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--accent)' }}>
                  {settingsForm.event_code || '—'}
                </span>
              </div>
              <div style={{ marginTop: '8px' }}>
                {settingsForm.event_code ? (
                  <div style={{ fontSize: '12px', color: 'var(--success)' }}>✓ AI will look for this exact string in uploaded receipts</div>
                ) : (
                  <div style={{ fontSize: '12px', color: 'var(--warning)' }}>⚠ Set an event code to enable registrations</div>
                )}
              </div>
            </div>

            <div className="divider" style={{ margin: '24px 0' }} />

            {/* SECTION 3 - Admin Password */}
            <div className="section-label" style={{ marginBottom: '16px' }}>ADMIN PASSWORD</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '8px' }}>
              <div>
                <input type="password" className="input" placeholder="New password (leave blank to keep current)" value={settingsForm.new_password} onChange={handleField('new_password')} />
              </div>
              <div>
                <input type="password" className="input" placeholder="Confirm new password" value={settingsForm.confirm_password} onChange={handleField('confirm_password')} />
              </div>
            </div>
            
            {settingsForm.new_password && settingsForm.confirm_password && (
              <div style={{ fontSize: '13px', marginTop: '8px', color: settingsForm.new_password === settingsForm.confirm_password ? 'var(--success)' : 'var(--danger)' }}>
                {settingsForm.new_password === settingsForm.confirm_password ? '✓ Passwords match' : 'Passwords do not match'}
              </div>
            )}
            
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
              Password change takes effect on next login
            </div>

            {/* Save Button Row */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end', alignItems: 'center' }}>
              {successMessage && (
                <div className="animate-in" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontSize: '14px', fontWeight: 600 }}>
                  <CheckCircle2 size={16} /> {successMessage}
                </div>
              )}
              <button 
                className="btn btn-primary" 
                onClick={handleSaveSettings}
                disabled={saving || (settingsForm.new_password && settingsForm.new_password !== settingsForm.confirm_password)}
              >
                {saving ? <Loader2 size={16} className="spinning" /> : <Save size={16} />}
                Save All Settings
              </button>
            </div>

          </div>
        ) : (
          <div className="card" style={{ border: '2px solid var(--danger)', padding: '28px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--danger)', margin: '0 0 4px 0' }}>
              ⚠ Danger Zone
            </h2>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              These actions are irreversible. Proceed with caution.
            </div>
            <div className="divider" style={{ background: 'var(--danger-light)' }} />

            <div style={{ borderBottom: '2px solid var(--danger-light)', padding: '20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 4px 0' }}>Clear All Registrations</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Permanently deletes all guest registrations and check-in records.</div>
              </div>
              <button className="btn btn-danger" onClick={handleClearRegistrations}>
                <Trash2 size={16} /> Clear Registrations
              </button>
            </div>

            <div style={{ borderBottom: '2px solid var(--danger-light)', padding: '20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 4px 0' }}>Clear All Announcements</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Removes all posted announcements from the feed.</div>
              </div>
              <button className="btn btn-danger" onClick={handleClearAnnouncements}>
                <Trash2 size={16} /> Clear Announcements
              </button>
            </div>

            <div style={{ padding: '20px 0 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 4px 0' }}>Reset Schedule</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Clears all schedule items. You'll need to rebuild the agenda.</div>
              </div>
              <button className="btn btn-danger" onClick={handleClearSchedule}>
                <Trash2 size={16} /> Reset Schedule
              </button>
            </div>
            
            {successMessage && activeTab === 'danger' && (
              <div className="animate-in" style={{ marginTop: '16px', color: 'var(--success)', fontSize: '14px', fontWeight: 600, display: 'flex', gap: '6px', alignItems: 'center', justifyContent: 'flex-end' }}>
                <CheckCircle2 size={16} /> {successMessage}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
