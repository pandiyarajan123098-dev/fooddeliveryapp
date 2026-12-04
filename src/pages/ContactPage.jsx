import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { sanitizeText, validateEmail } from '../utils/formatters';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = sanitizeText(form.name);
    const cleanEmail = sanitizeText(form.email);
    const cleanSubject = sanitizeText(form.subject);
    const cleanMessage = sanitizeText(form.message);

    if (cleanName.length < 2) {
      setStatus({ type: 'error', message: 'Please enter your full name.' });
      return;
    }
    if (!validateEmail(cleanEmail)) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    if (cleanMessage.length < 10) {
      setStatus({ type: 'error', message: 'Please enter a message of at least 10 characters.' });
      return;
    }

    const mailtoSubject = encodeURIComponent(cleanSubject || `Inquiry from ${cleanName}`);
    const mailtoBody = encodeURIComponent(
      `Name: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanMessage}`
    );
    window.location.href = `mailto:hello@saffronandflame.in?subject=${mailtoSubject}&body=${mailtoBody}`;
    setStatus({
      type: 'success',
      message: 'Your email client has been opened to send this inquiry directly to our support team.',
    });
  };

  return (
    <div>
      <section className="menu-header">
        <div className="container">
          <span className="section-eyebrow">We&apos;re Here to Help</span>
          <h1 className="section-title">Contact Saffron &amp; Flame</h1>
          <p className="section-subtitle">
            Questions about party catering, dietary allergens, or an active delivery? Reach out anytime.
          </p>
        </div>
      </section>

      <section className="section">
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 32,
          }}
        >
          <div
            style={{
              background: 'var(--bg-peach-soft)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              padding: 28,
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
              Kitchen &amp; Support Desk
            </h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <MapPin color="var(--accent)" size={20} style={{ flexShrink: 0, marginTop: 3 }} />
              <div>
                <strong>Flagship Cloud Kitchen</strong>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  142 Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <Phone color="var(--accent)" size={20} style={{ flexShrink: 0, marginTop: 3 }} />
              <div>
                <strong>Order Support Helpline</strong>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  +91 80 4123 9876
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <Mail color="var(--accent)" size={20} style={{ flexShrink: 0, marginTop: 3 }} />
              <div>
                <strong>Email</strong>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  hello@saffronandflame.in
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <Clock color="var(--accent)" size={20} style={{ flexShrink: 0, marginTop: 3 }} />
              <div>
                <strong>Kitchen Hours</strong>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  Daily: 11:00 AM – 11:30 PM IST
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-lg)',
              padding: 28,
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
              Send Us a Message
            </h2>

            {status.message && (
              <div className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`}>
                {status.message}
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                Your Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Aarav Mehta"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--border-medium)',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="aarav@example.com"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--border-medium)',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                Subject
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Catering / Order Inquiry"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--border-medium)',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How can our kitchen team assist you?"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--border-medium)',
                  resize: 'vertical',
                }}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              <Send size={16} /> Send Message
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

