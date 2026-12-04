import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, KeyRound, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resolveAsset, sanitizeText, validateEmail, validateIndianPhone } from '../utils/formatters';
import './AccountPage.css';

export default function AccountPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isSupabaseConfigured, login, register, resetPassword } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [forgotEmail, setForgotEmail] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/profile', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback({ type: '', message: '' });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!validateEmail(loginForm.email)) {
      setFeedback({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    if (loginForm.password.length < 6) {
      setFeedback({ type: 'error', message: 'Password must be at least 6 characters.' });
      return;
    }

    setSubmitting(true);
    const { error } = await login({
      email: loginForm.email,
      password: loginForm.password,
    });
    setSubmitting(false);

    if (error) {
      setFeedback({ type: 'error', message: error.message });
      return;
    }
    setFeedback({ type: 'success', message: 'Welcome back! Redirecting to your profile...' });
    navigate('/profile');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    const username = sanitizeText(registerForm.username);
    const fullName = sanitizeText(registerForm.fullName);
    const email = sanitizeText(registerForm.email);
    const phone = sanitizeText(registerForm.phone);

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setFeedback({
        type: 'error',
        message: 'Username must be 3–20 characters using only letters, numbers, or underscores.',
      });
      return;
    }
    if (fullName.length < 2) {
      setFeedback({ type: 'error', message: 'Please enter your full name.' });
      return;
    }
    if (!validateEmail(email)) {
      setFeedback({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    if (!validateIndianPhone(phone)) {
      setFeedback({
        type: 'error',
        message: 'Please enter a valid 10-digit Indian mobile number starting with 6–9.',
      });
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(registerForm.password)) {
      setFeedback({
        type: 'error',
        message: 'Password must be at least 8 characters and include at least 1 letter and 1 number.',
      });
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      setFeedback({ type: 'error', message: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    const { data, error } = await register({
      username,
      fullName,
      email,
      phone,
      password: registerForm.password,
    });
    setSubmitting(false);

    if (error) {
      setFeedback({ type: 'error', message: error.message });
      return;
    }

    if (data?.session) {
      setFeedback({ type: 'success', message: 'Account created! Redirecting...' });
      navigate('/profile');
    } else {
      setFeedback({
        type: 'success',
        message:
          'Registration successful! Please check your email inbox to confirm your account before signing in.',
      });
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!validateEmail(forgotEmail)) {
      setFeedback({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    setSubmitting(true);
    const { error } = await resetPassword(forgotEmail);
    setSubmitting(false);

    if (error) {
      setFeedback({ type: 'error', message: error.message });
      return;
    }
    setFeedback({
      type: 'success',
      message: 'Password reset link sent! Please check your email inbox.',
    });
  };

  return (
    <section className="auth-section">
      <div className="container">
        <div className="auth-shell">
          <div className="auth-visual">
            <img
              src={resolveAsset('/images/indian-biryani.jpg')}
              alt="Fresh Hyderabadi Saffron Dum Biryani from Saffron & Flame"
            />
            <div className="auth-visual-overlay">
              <span className="section-eyebrow" style={{ color: '#ffb499' }}>
                Saffron &amp; Flame Member Club
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.9rem',
                  lineHeight: 1.2,
                  marginBottom: 10,
                }}
              >
                Save Addresses, Sync Your Cart &amp; Track Live Orders.
              </h2>
              <p style={{ color: '#e5ddd5', fontSize: '0.92rem' }}>
                Join thousands of food lovers enjoying faster 1-click reorders and curated seasonal drops.
              </p>
            </div>
          </div>

          <div className="auth-card">
            {mode !== 'forgot' && (
              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                  onClick={() => switchMode('login')}
                >
                  Login
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
                  onClick={() => switchMode('register')}
                >
                  Register
                </button>
              </div>
            )}

            {!isSupabaseConfigured && (
              <div className="alert alert-warning" style={{ marginBottom: 16 }}>
                <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Supabase Backend Not Connected Yet:</strong> Copy{' '}
                  <code>.env.example</code> to <code>.env</code> and add your{' '}
                  <code>VITE_SUPABASE_URL</code> &amp; <code>VITE_SUPABASE_ANON_KEY</code> to enable real authentication.
                </div>
              </div>
            )}

            {feedback.message && (
              <div
                className={`alert ${
                  feedback.type === 'error' ? 'alert-error' : 'alert-success'
                }`}
                style={{ marginBottom: 16 }}
              >
                {feedback.message}
              </div>
            )}

            {mode === 'login' && (
              <form className="auth-form" onSubmit={handleLogin} noValidate>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', marginBottom: 4 }}>
                  Welcome Back
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 8 }}>
                  Sign in to manage your saved addresses and order history.
                </p>

                <div className="auth-field">
                  <label htmlFor="login-email">Email Address</label>
                  <input
                    id="login-email"
                    type="email"
                    className="auth-input"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="login-password">Password</label>
                  <div className="password-wrap">
                    <input
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      className="auth-input"
                      required
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.86rem' }}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-lg"
                  style={{ marginTop: 6 }}
                >
                  <LogIn size={18} />
                  {submitting ? 'Signing In...' : 'Login to Account'}
                </button>
              </form>
            )}

            {mode === 'register' && (
              <form className="auth-form" onSubmit={handleRegister} noValidate>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', marginBottom: 4 }}>
                  Create Your Account
                </h1>

                <div className="auth-row-2">
                  <div className="auth-field">
                    <label htmlFor="reg-username">Username</label>
                    <input
                      id="reg-username"
                      type="text"
                      className="auth-input"
                      required
                      value={registerForm.username}
                      onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                      placeholder="aarav_m"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="reg-fullname">Full Name</label>
                    <input
                      id="reg-fullname"
                      type="text"
                      className="auth-input"
                      required
                      value={registerForm.fullName}
                      onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                      placeholder="Aarav Mehta"
                    />
                  </div>
                </div>

                <div className="auth-row-2">
                  <div className="auth-field">
                    <label htmlFor="reg-email">Email Address</label>
                    <input
                      id="reg-email"
                      type="email"
                      className="auth-input"
                      required
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                      placeholder="you@example.com"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="reg-phone">Mobile Number</label>
                    <input
                      id="reg-phone"
                      type="tel"
                      maxLength={10}
                      className="auth-input"
                      required
                      value={registerForm.phone}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          phone: e.target.value.replace(/\D/g, ''),
                        })
                      }
                      placeholder="9876543210"
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="reg-password">Password</label>
                  <div className="password-wrap">
                    <input
                      id="reg-password"
                      type={showPass ? 'text' : 'password'}
                      className="auth-input"
                      required
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                      placeholder="Min 8 chars, include letter & number"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="reg-confirm">Confirm Password</label>
                  <div className="password-wrap">
                    <input
                      id="reg-confirm"
                      type={showConfirmPass ? 'text' : 'password'}
                      className="auth-input"
                      required
                      value={registerForm.confirmPassword}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, confirmPassword: e.target.value })
                      }
                      placeholder="Re-enter password"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowConfirmPass((p) => !p)}
                      aria-label={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-lg"
                  style={{ marginTop: 6 }}
                >
                  <UserPlus size={18} />
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>
            )}

            {mode === 'forgot' && (
              <form className="auth-form" onSubmit={handleForgot} noValidate>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', marginBottom: 4 }}>
                  Reset Password
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 8 }}>
                  Enter your registered email and we will send a password reset link.
                </p>

                <div className="auth-field">
                  <label htmlFor="forgot-email">Email Address</label>
                  <input
                    id="forgot-email"
                    type="email"
                    className="auth-input"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn btn-primary btn-lg">
                  <KeyRound size={18} />
                  {submitting ? 'Sending Link...' : 'Send Reset Link'}
                </button>

                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => switchMode('login')}
                >
                  Back to Login
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

