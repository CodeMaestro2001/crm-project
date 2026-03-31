import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../api/auth';

interface RegisterForm {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  organization_name: string;
}

interface FieldConfig {
  key: keyof RegisterForm;
  label: string;
  type?: string;
}

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterForm>({
    email: '', password: '', first_name: '',
    last_name: '', organization_name: '',
  });
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/login');
    } catch (err: any) {
      setError(JSON.stringify(err.response?.data || 'Registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  const fields: FieldConfig[] = [
    { key: 'first_name', label: 'First Name' },
    { key: 'last_name', label: 'Last Name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'password', label: 'Password', type: 'password' },
    { key: 'organization_name', label: 'Organization Name' },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          {fields.map(({ key, label, type = 'text' }) => (
            <div key={key} style={styles.field}>
              <label style={styles.label}>{label}</label>
              <input
                style={styles.input}
                type={type}
                value={form[key]}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setForm({ ...form, [key]: e.target.value })
                }
                required
              />
            </div>
          ))}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p style={styles.footer}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center', background: '#f1f5f9',
  },
  card: {
    background: '#fff', padding: '40px', borderRadius: '12px',
    width: '100%', maxWidth: '420px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
  },
  title: { marginBottom: '24px', color: '#1e293b', textAlign: 'center' },
  error: {
    background: '#fee2e2', color: '#dc2626', padding: '10px',
    borderRadius: '6px', marginBottom: '16px', fontSize: '13px',
  },
  field: { marginBottom: '14px' },
  label: { display: 'block', marginBottom: '6px', fontSize: '14px', color: '#374151' },
  input: {
    width: '100%', padding: '10px', border: '1px solid #d1d5db',
    borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box',
  },
  btn: {
    width: '100%', padding: '12px', background: '#3b82f6', color: '#fff',
    border: 'none', borderRadius: '6px', fontSize: '15px', cursor: 'pointer', marginTop: '8px',
  },
  footer: { textAlign: 'center', marginTop: '16px', fontSize: '14px' },
};