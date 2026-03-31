import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../api/auth';
import useAuthStore, { type User } from '../store/authStore';

interface LoginForm {
  email: string;
  password: string;
}

interface LoginResponse {
  data: {
    user: User;
    access: string;
    refresh: string;
  };
}

export default function LoginPage() {
  const [form, setForm] = useState<LoginForm>({ email: '', password: '' });
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res: LoginResponse = await login(form);
      setAuth(res.data.user, res.data.access, res.data.refresh);
      navigate('/dashboard');
    } catch {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .login-root {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'DM Sans', sans-serif;
          background: #0d0d0d;
        }

        /* LEFT PANEL */
        .login-left {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px;
          background: #0d0d0d;
          overflow: hidden;
        }
        .login-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 50% at 20% 30%, rgba(234,179,8,0.12) 0%, transparent 70%),
            radial-gradient(ellipse 40% 40% at 80% 80%, rgba(234,179,8,0.06) 0%, transparent 60%);
          pointer-events: none;
        }
        .left-brand {
          font-family: 'DM Serif Display', serif;
          font-size: 22px;
          color: #eab308;
          letter-spacing: -0.5px;
          position: relative;
          z-index: 1;
        }
        .left-copy {
          position: relative;
          z-index: 1;
        }
        .left-copy h1 {
          font-family: 'DM Serif Display', serif;
          font-size: clamp(36px, 4vw, 52px);
          color: #fafafa;
          line-height: 1.1;
          margin-bottom: 16px;
          letter-spacing: -1px;
        }
        .left-copy h1 em {
          color: #eab308;
          font-style: italic;
        }
        .left-copy p {
          color: #71717a;
          font-size: 15px;
          font-weight: 300;
          line-height: 1.6;
          max-width: 320px;
        }
        .left-stats {
          display: flex;
          gap: 32px;
          position: relative;
          z-index: 1;
        }
        .stat-item { display: flex; flex-direction: column; gap: 4px; }
        .stat-number {
          font-family: 'DM Serif Display', serif;
          font-size: 28px;
          color: #fafafa;
          letter-spacing: -1px;
        }
        .stat-label { font-size: 12px; color: #52525b; font-weight: 300; text-transform: uppercase; letter-spacing: 1px; }

        /* RIGHT PANEL */
        .login-right {
          background: #fafafa;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px;
        }
        .login-card {
          width: 100%;
          max-width: 380px;
          animation: fadeUp 0.5s ease both;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .card-heading {
          margin-bottom: 8px;
          font-family: 'DM Serif Display', serif;
          font-size: 28px;
          color: #0d0d0d;
          letter-spacing: -0.5px;
        }
        .card-sub {
          font-size: 14px;
          color: #71717a;
          margin-bottom: 36px;
          font-weight: 300;
        }

        /* ERROR */
        .error-box {
          background: #fef2f2;
          border-left: 3px solid #dc2626;
          color: #dc2626;
          padding: 12px 14px;
          border-radius: 4px;
          margin-bottom: 20px;
          font-size: 13px;
        }

        /* FIELD */
        .field { margin-bottom: 20px; }
        .field label {
          display: block;
          font-size: 12px;
          font-weight: 500;
          color: #3f3f46;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 8px;
        }
        .field input {
          width: 100%;
          padding: 13px 16px;
          background: #fff;
          border: 1.5px solid #e4e4e7;
          border-radius: 6px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #0d0d0d;
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none;
        }
        .field input:focus {
          border-color: #eab308;
          box-shadow: 0 0 0 3px rgba(234,179,8,0.12);
        }
        .field input::placeholder { color: #a1a1aa; }

        /* BUTTON */
        .submit-btn {
          width: 100%;
          padding: 14px;
          background: #0d0d0d;
          color: #fafafa;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 500;
          letter-spacing: 0.3px;
          cursor: pointer;
          margin-top: 8px;
          transition: background 0.2s, transform 0.15s;
          position: relative;
          overflow: hidden;
        }
        .submit-btn:hover:not(:disabled) { background: #1a1a1a; transform: translateY(-1px); }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .submit-btn.loading { color: transparent; }
        .submit-btn.loading::after {
          content: '';
          position: absolute;
          inset: 0;
          margin: auto;
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* FOOTER */
        .card-footer {
          text-align: center;
          margin-top: 24px;
          font-size: 13px;
          color: #71717a;
        }
        .card-footer a {
          color: #0d0d0d;
          font-weight: 500;
          text-decoration: none;
          border-bottom: 1px solid #eab308;
          padding-bottom: 1px;
          transition: color 0.2s;
        }
        .card-footer a:hover { color: #eab308; }

        /* RESPONSIVE */
        @media (max-width: 768px) {
          .login-root { grid-template-columns: 1fr; }
          .login-left { display: none; }
          .login-right { padding: 32px 24px; }
        }
      `}</style>

      <div className="login-root">
        {/* Left Panel */}
        <div className="login-left">
          <div className="left-brand">◆ CRM</div>
          <div className="left-copy">
            <h1>Your pipeline,<br /><em>under control.</em></h1>
            <p>Manage customers, track deals, and close faster — all in one place.</p>
          </div>
          <div className="left-stats">
            <div className="stat-item">
              <span className="stat-number">12k+</span>
              <span className="stat-label">Active Users</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">98%</span>
              <span className="stat-label">Uptime</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">4.9★</span>
              <span className="stat-label">Rating</span>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="login-right">
          <div className="login-card">
            <h2 className="card-heading">Welcome back</h2>
            <p className="card-sub">Sign in to continue to your workspace</p>

            {error && <div className="error-box">{error}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                />
              </div>

              <button
                type="submit"
                className={`submit-btn${loading ? ' loading' : ''}`}
                disabled={loading}
              >
                {loading ? '' : 'Sign In'}
              </button>
            </form>

            <p className="card-footer">
              No account? <Link to="/register">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
