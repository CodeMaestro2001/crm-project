import { useEffect, useState } from 'react';
import Layout from '../components/layout/Layout';
import useAuthStore from '../store/authStore';
import { getCompanies } from '../api/companies';
import { getContacts } from '../api/contacts';
import { getActivityLogs } from '../api/activity';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ companies: 0, contacts: 0, logs: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [c, ct, a] = await Promise.all([
          getCompanies({ page_size: 1 }),
          getContacts({ page_size: 1 }),
          getActivityLogs({ page_size: 1 }),
        ]);
        setStats({
          companies: c.data.count || 0,
          contacts: ct.data.count || 0,
          logs: a.data.count || 0,
        });
      } catch {
        console.error('Failed to load stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    { label: 'Companies', value: stats.companies, color: '#3b82f6' },
    { label: 'Contacts', value: stats.contacts, color: '#10b981' },
    { label: 'Activity Logs', value: stats.logs, color: '#f59e0b' },
  ];

  return (
    <Layout>
      <h1 style={styles.title}>Welcome, {user?.first_name}!</h1>
      <p style={styles.sub}>{user?.organization?.name} - {user?.role}</p>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={styles.grid}>
          {cards.map((c) => (
            <div key={c.label} style={{ ...styles.card, borderTop: `4px solid ${c.color}` }}>
              <div style={{ ...styles.value, color: c.color }}>{c.value}</div>
              <div style={styles.cardLabel}>{c.label}</div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  title: { fontSize: '24px', color: '#1e293b', marginBottom: '4px' },
  sub: { color: '#64748b', marginBottom: '32px', fontSize: '14px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' },
  card: {
    background: '#fff',
    padding: '24px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  value: { fontSize: '36px', fontWeight: 700, marginBottom: '8px' },
  cardLabel: { color: '#64748b', fontSize: '14px' },
};
