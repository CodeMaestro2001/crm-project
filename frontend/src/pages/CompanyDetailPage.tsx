import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { getCompany, type Company } from '../api/companies';
import { getContacts, createContact, updateContact, deleteContact, type Contact } from '../api/contacts';
import useAuthStore from '../store/authStore';

export default function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const companyId = id ?? '';
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [company, setCompany] = useState<Company | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', role: '' });
  const [error, setError] = useState('');
  const pageSize = 10;

  useEffect(() => {
    if (!companyId) {
      navigate('/companies');
      return;
    }

    getCompany(companyId)
      .then((res) => setCompany(res.data))
      .catch(() => navigate('/companies'));
  }, [companyId, navigate]);

  const fetchContacts = async () => {
    if (!companyId) return;

    try {
      const res = await getContacts({ company: companyId, page, page_size: pageSize });
      setContacts(res.data.results || []);
      setCount(res.data.count || 0);
    } catch {
      console.error('Failed to load contacts');
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [page, companyId]);

  const resetFormState = (): void => {
    setForm({ full_name: '', email: '', phone: '', role: '' });
    setEditingContactId(null);
    setShowForm(false);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingContactId) {
        await updateContact(editingContactId, form);
      } else {
        await createContact({ ...form, company: companyId });
      }
      resetFormState();
      fetchContacts();
    } catch (err: any) {
      setError(JSON.stringify(err.response?.data || 'Failed.'));
    }
  };

  const startCreate = (): void => {
    setForm({ full_name: '', email: '', phone: '', role: '' });
    setEditingContactId(null);
    setError('');
    setShowForm(true);
  };

  const startEdit = (contact: Contact): void => {
    setForm({
      full_name: contact.full_name || '',
      email: contact.email || '',
      phone: contact.phone || '',
      role: contact.role || '',
    });
    setEditingContactId(contact.id);
    setError('');
    setShowForm(true);
  };

  const handleDelete = async (contactId: string) => {
    if (!window.confirm('Delete this contact?')) return;
    try {
      await deleteContact(contactId);
      fetchContacts();
    } catch {
      alert('Failed to delete.');
    }
  };

  const totalPages = Math.ceil(count / pageSize);

  if (!company) return <Layout><p>Loading...</p></Layout>;

  return (
    <Layout>
      <button onClick={() => navigate('/companies')} style={styles.back}>{"<-"} Back</button>
      <div style={styles.companyCard}>
        <h1 style={styles.name}>{company.name}</h1>
        <p style={styles.meta}>{company.industry} - {company.country}</p>
      </div>

      <div style={styles.header}>
        <h2 style={styles.subtitle}>Contacts ({count})</h2>
        <button
          style={styles.btn}
          onClick={() => {
            if (showForm) {
              resetFormState();
              return;
            }
            startCreate();
          }}
        >
          {showForm ? 'Cancel' : '+ Add Contact'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.error}>{error}</div>}
          {[
            { key: 'full_name', placeholder: 'Full Name', required: true },
            { key: 'email', placeholder: 'Email', type: 'email', required: true },
            { key: 'phone', placeholder: 'Phone (optional)' },
            { key: 'role', placeholder: 'Role (optional)' },
          ].map(({ key, placeholder, type = 'text', required }) => (
            <input
              key={key}
              style={styles.input}
              type={type}
              placeholder={placeholder}
              value={form[key as keyof typeof form]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              required={required}
            />
          ))}
          <button type="submit" style={styles.btn}>
            {editingContactId ? 'Update Contact' : 'Add Contact'}
          </button>
        </form>
      )}

      <div style={styles.table}>
        <div style={styles.tableHeader}>
          <span>Name</span><span>Email</span>
          <span>Phone</span><span>Role</span><span>Actions</span>
        </div>
        {contacts.map((c) => (
          <div key={c.id} style={styles.row}>
            <span>{c.full_name}</span>
            <span>{c.email}</span>
            <span>{c.phone || '-'}</span>
            <span>{c.role || '-'}</span>
            <span style={styles.actionCell}>
              {(user?.role === 'admin' || user?.role === 'manager') && (
                <button style={styles.editBtn} onClick={() => startEdit(c)}>
                  Edit
                </button>
              )}
              {user?.role === 'admin' && (
                <button style={styles.deleteBtn} onClick={() => handleDelete(c.id)}>
                  Delete
                </button>
              )}
            </span>
          </div>
        ))}
        {contacts.length === 0 && (
          <p style={{ padding: '20px', color: '#64748b' }}>No contacts yet.</p>
        )}
      </div>

      <div style={styles.pagination}>
        <button style={styles.pageBtn} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span style={{ fontSize: '14px', color: '#64748b' }}>Page {page} of {totalPages || 1}</span>
        <button style={styles.pageBtn} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </Layout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  back: { background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: '14px', marginBottom: '16px', padding: 0 },
  companyCard: { background: '#fff', padding: '24px', borderRadius: '10px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  name: { fontSize: '22px', color: '#1e293b', margin: 0 },
  meta: { color: '#64748b', fontSize: '14px', marginTop: '6px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  subtitle: { fontSize: '18px', color: '#1e293b' },
  btn: { background: '#3b82f6', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' },
  form: { background: '#fff', padding: '20px', borderRadius: '10px', marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' },
  input: { padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', minWidth: '180px' },
  error: { background: '#fee2e2', color: '#dc2626', padding: '8px', borderRadius: '6px', width: '100%', fontSize: '13px' },
  table: { background: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr', padding: '12px 20px', background: '#f8fafc', fontWeight: 600, fontSize: '13px', color: '#64748b' },
  row: { display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr', padding: '14px 20px', borderTop: '1px solid #f1f5f9', fontSize: '14px', alignItems: 'center' },
  actionCell: { display: 'flex', gap: '8px', alignItems: 'center' },
  editBtn: { background: '#f59e0b', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' },
  deleteBtn: { background: '#ef4444', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '20px' },
  pageBtn: { padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', background: '#fff' },
};
