import React, { useState, useRef, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { verifyReceipt } from '../api';
import Ticket from '../components/Ticket';
import { UploadCloud, Paperclip, Sparkles, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const TypewriterMessages = [
  "Reading receipt number...",
  "Checking fee description...",
  "Verifying payment amount...",
  "Confirming event registration...",
  "Almost done..."
];

export default function Register() {
  const { settings, refreshGuests } = useContext(AppContext);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle"); // "idle" | "verifying" | "success" | "failed"
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [msgIndex, setMsgIndex] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const eventName = settings?.event_name || 'Profile Forge';
  const eventDate = settings?.event_date || 'TBD';
  const eventVenue = settings?.event_venue || 'TBD';

  useEffect(() => {
    let interval;
    if (status === 'verifying') {
      interval = setInterval(() => {
        setMsgIndex((prev) => (prev + 1) % TypewriterMessages.length);
      }, 1800);
    }
    return () => clearInterval(interval);
  }, [status]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };
  const onDragLeave = () => setDragOver(false);
  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(droppedFile);
    }
  };

  const handleVerify = async () => {
    if (!file) return;
    setStatus("verifying");
    setMsgIndex(0);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await verifyReceipt(formData);
      if (response.verified === true) {
        setResult(response);
        await refreshGuests();
        setStatus("success");
      } else {
        setErrorMessage(response.message || "Verification failed. Please try again.");
        setStatus("failed");
      }
    } catch (e) {
      console.error(e);
      setErrorMessage("Something went wrong communicating with the server.");
      setStatus("failed");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="animate-in" style={{ maxWidth: '640px', margin: '0 auto', padding: '40px 24px' }}>
      
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .ticket-print, .ticket-print * { visibility: visible; }
          .ticket-print { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; box-shadow: none; }
          .hide-on-print { display: none !important; }
        }
        @keyframes scan {
          0% { top: 0%; box-shadow: 0 0 10px rgba(0,87,255,0.8); }
          100% { top: 100%; box-shadow: 0 0 10px rgba(0,87,255,0); }
        }
        @keyframes radar {
          0% { box-shadow: 0 0 0 0 rgba(0,87,255,0.4); }
          100% { box-shadow: 0 0 0 20px rgba(0,87,255,0); }
        }
      `}</style>
      
      <div className="hide-on-print" style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div className="section-label">PROFILE FORGE &middot; REGISTRATION</div>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: 700, margin: '8px 0' }}>{eventName}</h1>
        <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          {eventDate} &middot; {eventVenue}
        </div>
        <div className="divider" style={{ marginTop: '24px' }} />
      </div>

      {status === 'idle' && (
        <div className="animate-in">
          {!preview ? (
            <div 
              className="card"
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: '2px dashed var(--border)',
                padding: '48px 32px',
                textAlign: 'center',
                cursor: 'pointer',
                background: dragOver ? 'var(--accent-light)' : 'var(--surface)',
                borderColor: dragOver ? 'var(--accent)' : 'var(--border)',
                transition: 'var(--transition)',
                marginBottom: '24px'
              }}
            >
              <UploadCloud size={48} color={dragOver ? 'var(--accent)' : 'var(--text-muted)'} style={{ margin: '0 auto' }} />
              <div style={{ fontSize: '18px', fontWeight: 700, margin: '12px 0 4px', color: dragOver ? 'var(--accent-dark)' : 'inherit' }}>
                Upload your fee receipt
              </div>
              <div style={{ fontSize: '13px', color: dragOver ? 'var(--accent)' : 'var(--text-muted)' }}>
                Supports JPG, PNG, PDF &middot; Max 5MB
              </div>
              <button 
                className="btn btn-primary" 
                style={{ marginTop: '24px' }}
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              >
                <Paperclip size={16} /> Choose File
              </button>
            </div>
          ) : (
            <div className="card" style={{ padding: '32px', textAlign: 'center', marginBottom: '24px' }}>
              <img src={preview} alt="Receipt preview" style={{ maxHeight: '240px', objectFit: 'contain', border: '2px solid var(--border)', boxShadow: 'var(--shadow)', borderRadius: 'var(--radius)', maxWidth: '100%' }} />
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', marginTop: '16px' }}>
                {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '24px' }}>
                <button className="btn btn-ghost" onClick={() => { setFile(null); setPreview(null); }}>
                  <RefreshCw size={16} /> Change File
                </button>
                <button className="btn btn-primary" onClick={handleVerify}>
                  <Sparkles size={16} /> Verify with AI
                </button>
              </div>
            </div>
          )}
          
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            accept="image/*,.pdf" 
            onChange={handleFileChange} 
          />

          <div style={{ background: 'var(--accent-light)', border: '2px solid var(--accent)', padding: '24px', borderRadius: 'var(--radius)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-dark)', marginBottom: '16px' }}>How it works</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                "Upload your Karunya fee receipt",
                "Our AI reads and verifies your payment",
                "Get your digital entry pass instantly"
              ].map((step, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ width: '20px', height: '20px', background: 'var(--accent)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700 }}>
                    {idx + 1}
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--accent-dark)' }}>{step}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {status === 'verifying' && (
        <div className="card animate-in" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{
            position: 'relative', width: '120px', height: '120px', margin: '0 auto',
            border: '3px solid var(--accent)',
            animation: 'radar 1.5s infinite ease-out',
            borderRadius: 'var(--radius)',
            overflow: 'hidden'
          }}>
            <img src={preview} alt="Scanning" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
            <div style={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '2px',
              background: 'var(--accent)', animation: 'scan 1.5s linear infinite'
            }} />
          </div>
          
          <div style={{ fontSize: '18px', fontWeight: 700, margin: '24px 0 6px' }}>
            AI is reading your receipt...
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
            Extracting payment details &middot; Verifying event code
          </div>
          
          <div className="animate-in" key={msgIndex} style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent)', marginTop: '24px', fontWeight: 700 }}>
            &gt; {TypewriterMessages[msgIndex]}
          </div>
        </div>
      )}

      {status === 'success' && result && (
        <div className="animate-in">
          <div className="hide-on-print" style={{ background: 'var(--success-light)', border: '2px solid var(--success)', padding: '16px 20px', borderRadius: 'var(--radius)', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
            <CheckCircle2 size={32} color="var(--success)" />
            <div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--success)' }}>Registration Successful!</div>
              <div style={{ fontSize: '14px', color: '#1a7a33', marginTop: '2px' }}>Welcome, {result.registration.name}!</div>
            </div>
          </div>
          
          <div className="ticket-print">
            <Ticket 
              registration={result.registration} 
              eventName={eventName} 
              eventDate={eventDate} 
              eventVenue={eventVenue} 
            />
          </div>

          <div className="hide-on-print" style={{ marginTop: '24px' }}>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handlePrint}>
              &darr; Download Ticket
            </button>
            <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }} onClick={() => { setStatus('idle'); setFile(null); setPreview(null); }}>
              Register Another Person
            </button>
          </div>
        </div>
      )}

      {status === 'failed' && (
        <div className="card animate-in hide-on-print" style={{ border: '2px solid var(--danger)', background: 'var(--danger-light)', padding: '32px', textAlign: 'center' }}>
          <XCircle size={48} color="var(--danger)" style={{ margin: '0 auto' }} />
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--danger)', margin: '16px 0 8px' }}>
            Verification Failed
          </div>
          <div style={{ fontSize: '14px', color: 'var(--danger)', opacity: 0.9, marginBottom: '24px', maxWidth: '400px', margin: '0 auto 24px' }}>
            {errorMessage}
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => setStatus('idle')}>
              Try Again
            </button>
            <Link to="/announcements" className="btn btn-ghost" style={{ justifyContent: 'center' }}>
              Need Help?
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}
