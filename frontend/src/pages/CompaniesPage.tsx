import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { getCompanies, createCompany, updateCompany, deleteCompany, type Company, type CompanyParams } from '../api/companies';
import useAuthStore from '../store/authStore';

interface CompanyForm {
  name: string;
  industry: string;
  country: string;
  logo: File | null;
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [count, setCount] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [form, setForm] = useState<CompanyForm>({ name: '', industry: '', country: '', logo: null });
  const [currentLogoUrl, setCurrentLogoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const pageSize = 10;

  const fetchCompanies = async (): Promise<void> => {
    setLoading(true);
    try {
      const params: CompanyParams = { page, search, page_size: pageSize };
      const res = await getCompanies(params);
      const data = res.data;
      setCompanies(data.results || []);
      setCount(data.count || 0);
    } catch {
      console.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, [page, search]);

  const resetFormState = (): void => {
    setForm({ name: '', industry: '', country: '', logo: null });
    setCurrentLogoUrl(null);
    setEditingCompanyId(null);
    setShowForm(false);
    setError('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError('');
    try {
      const payload = new FormData();
      payload.append('name', form.name);
      payload.append('industry', form.industry);
      payload.append('country', form.country);
      if (form.logo) {
        payload.append('logo', form.logo);
      }

      if (editingCompanyId) {
        await updateCompany(editingCompanyId, payload);
      } else {
        await createCompany(payload);
      }
      resetFormState();
      await fetchCompanies();
    } catch (err: any) {
      setError(JSON.stringify(err.response?.data || 'Failed to save company.'));
    }
  };

  const startCreate = (): void => {
    setForm({ name: '', industry: '', country: '', logo: null });
    setCurrentLogoUrl(null);
    setEditingCompanyId(null);
    setError('');
    setShowForm(true);
  };

  const startEdit = (company: Company): void => {
    setForm({
      name: company.name || '',
      industry: company.industry || '',
      country: company.country || '',
      logo: null,
    });
    setCurrentLogoUrl(company.logo || null);
    setEditingCompanyId(company.id);
    setError('');
    setShowForm(true);
  };

  const handleDelete = async (id: string): Promise<void> => {
    if (!window.confirm('Delete this company?')) return;
    try {
      await deleteCompany(id);
      fetchCompanies();
    } catch {
      alert('Failed to delete.');
    }
  };

  const totalPages = Math.ceil(count / pageSize);

  return (
    <Layout>
      <div style={styles.header}>
        <h1 style={styles.title}>Companies</h1>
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
          {showForm ? 'Cancel' : '+ Add Company'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.error}>{error}</div>}
          {(['name', 'industry', 'country'] as const).map((f) => (
            <input
              key={f}
              style={styles.input}
              placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
              value={form[f]}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setForm({ ...form, [f]: e.target.value })
              }
              required={f === 'name'}
            />
          ))}
          <div style={styles.fileWrap}>
            <label style={styles.fileLabel}>Company Logo (optional)</label>
            <input
              style={styles.fileInput}
              type="file"
              accept="image/*"
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                const file = e.target.files?.[0] || null;
                setForm((prev) => ({ ...prev, logo: file }));
              }}
            />
            {currentLogoUrl && !form.logo && (
              <img style={styles.logoPreview} src={currentLogoUrl} alt="Current company logo" />
            )}
            {form.logo && (
              <p style={styles.fileName}>Selected: {form.logo.name}</p>
            )}
          </div>
          <button type="submit" style={styles.btn}>
            {editingCompanyId ? 'Update' : 'Create'}
          </button>
        </form>
      )}

      <input
        style={{ ...styles.input, marginBottom: '20px' }}
        placeholder="Search companies..."
        value={search}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {loading ? <p>Loading...</p> : (
        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <span>Name</span><span>Industry</span>
            <span>Country</span><span>Contacts</span><span>Actions</span>
          </div>
          {companies.map((c) => (
            <div key={c.id} style={styles.row}>
              <span
                style={styles.link}
                onClick={() => navigate(`/companies/${c.id}`)}
              >{c.name}</span>
              <span>{c.industry || '-'}</span>
              <span>{c.country || '-'}</span>
              <span>{c.contacts_count}</span>
              <span style={styles.actionCell}>
                {(user?.role === 'admin' || user?.role === 'manager') && (
                  <button
                    style={styles.editBtn}
                    onClick={() => startEdit(c)}
                  >
                    Edit
                  </button>
                )}
                {user?.role === 'admin' && (
                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDelete(c.id)}
                  >Delete</button>
                )}
              </span>
            </div>
          ))}
          {companies.length === 0 && (
            <p style={{ padding: '20px', color: '#64748b' }}>No companies found.</p>
          )}
        </div>
      )}

      <div style={styles.pagination}>
        <button
          style={styles.pageBtn}
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >Previous</button>
        <span style={{ fontSize: '14px', color: '#64748b' }}>
          Page {page} of {totalPages || 1}
        </span>
        <button
          style={styles.pageBtn}
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
        >Next</button>
      </div>
    </Layout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  title: { fontSize: '22px', color: '#1e293b' },
  btn: { background: '#3b82f6', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' },
  form: { background: '#fff', padding: '20px', borderRadius: '10px', marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' },
  input: { padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', minWidth: '180px' },
  fileWrap: { display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '240px' },
  fileLabel: { fontSize: '12px', color: '#334155', fontWeight: 600 },
  fileInput: { fontSize: '13px', color: '#334155' },
  fileName: { fontSize: '12px', color: '#475569', margin: 0 },
  logoPreview: { width: '64px', height: '64px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e2e8f0' },
  error: { background: '#fee2e2', color: '#dc2626', padding: '8px', borderRadius: '6px', width: '100%', fontSize: '13px' },
  table: { background: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', padding: '12px 20px', background: '#f8fafc', fontWeight: 600, fontSize: '13px', color: '#64748b' },
  row: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', padding: '14px 20px', borderTop: '1px solid #f1f5f9', fontSize: '14px', alignItems: 'center' },
  link: { color: '#3b82f6', cursor: 'pointer', fontWeight: 500 },
  actionCell: { display: 'flex', gap: '8px', alignItems: 'center' },
  editBtn: { background: '#f59e0b', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' },
  deleteBtn: { background: '#ef4444', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '20px' },
  pageBtn: { padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', background: '#fff' },
};
