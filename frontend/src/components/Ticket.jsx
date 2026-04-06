import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function Ticket({ registration, eventName, eventDate, eventVenue }) {
  if (!registration) return null;

  return (
    <div className="ticket-wrapper animate-in" style={{
      maxWidth: '480px', margin: '0 auto',
      border: '3px solid var(--border)',
      boxShadow: 'var(--shadow-lg)',
      borderRadius: 'var(--radius)',
      background: 'var(--surface)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Top Section */}
      <div style={{
        background: 'var(--accent)',
        color: 'white',
        padding: '32px 28px 24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', opacity: 0.75, letterSpacing: '0.12em' }}>
              ENTRY PASS
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '26px', fontWeight: 700, margin: '4px 0 8px' }}>
              {eventName || "Profile Forge"}
            </div>
            <div style={{ fontSize: '13px', opacity: 0.8, lineHeight: 1.5 }}>
              <div>{eventDate || "TBD"}</div>
              <div>{eventVenue || "TBD"}</div>
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{
              width: '64px', height: '64px',
              border: '3px solid white',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <CheckCircle2 color="white" size={36} />
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', textTransform: 'uppercase', textAlign: 'center', opacity: 0.8, marginTop: '6px' }}>
              VERIFIED
            </div>
          </div>
        </div>
      </div>

      {/* Perforation */}
      <div style={{ position: 'relative', borderTop: '3px dashed rgba(26,26,26,0.3)', width: '100%' }}>
        <div style={{
          position: 'absolute', width: '20px', height: '20px', borderRadius: '50%',
          background: 'var(--bg)', border: '3px solid var(--border)',
          top: '-12px', left: '-13px'
        }} />
        <div style={{
          position: 'absolute', width: '20px', height: '20px', borderRadius: '50%',
          background: 'var(--bg)', border: '3px solid var(--border)',
          top: '-12px', right: '-13px'
        }} />
      </div>

      {/* Bottom Section */}
      <div style={{ background: 'var(--surface)', padding: '20px 28px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <div className="section-label">ATTENDEE NAME</div>
            <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>{registration.name}</div>
          </div>
          <div>
            <div className="section-label">REG. NO.</div>
            <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>{registration.register_no}</div>
          </div>
          <div>
            <div className="section-label">PROGRAMME</div>
            <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>{registration.programme}</div>
          </div>
          <div>
            <div className="section-label">RECEIPT ID</div>
            <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>{registration.receipt_id}</div>
          </div>
          <div>
            <div className="section-label">AMOUNT PAID</div>
            <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>Rs. {registration.amount_paid}</div>
          </div>
          <div>
            <div className="section-label">RECEIPT DATE</div>
            <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>{registration.receipt_date}</div>
          </div>
        </div>

        <div style={{ borderTop: '2px solid var(--surface-2)', paddingTop: '16px', margin: '24px 0 8px', textAlign: 'center' }}>
          <div className="section-label" style={{ marginBottom: '8px' }}>ENTRY CODE</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '28px', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--accent)' }}>
            {registration.ticket_code}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Present this code at the venue entrance
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{
        background: 'var(--surface-2)', borderTop: '2px solid var(--border)',
        padding: '10px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>
          {eventName || "Profile Forge"}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
          Powered by EVENTRA
        </div>
      </div>

    </div>
  );
}
