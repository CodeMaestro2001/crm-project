import { useEffect, useState } from 'react';
import Layout from '../components/layout/Layout';
import { getActivityLogs } from '../api/activity';

const ACTION_COLORS: Record<string, string> = {
  CREATE: '#10b981',
  UPDATE: '#f59e0b',
  DELETE: '#ef4444',
};

export default function ActivityPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState({ action: '', model_name: '' });
  const [loading, setLoading] = useState(true);
  const pageSize = 20;

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = { page, page_size: pageSize, ...filter };
      const res = await getActivityLogs(params);
      setLogs(res.data.results || []);
      setCount(res.data.count || 0);
    } catch {
      console.error('Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, [page, filter]);

  const totalPages = Math.ceil(count / pageSize);

  return (
    <Layout>
      <h1 style={styles.title}>Activity Log</h1>
      <div style={styles.filters}>
        <select style={styles.select} value={filter.action}
          onChange={(e) => { setFilter({ ...filter, action: e.target.value }); setPage(1); }}>
          <option value="">All Actions</option>
          <option value="CREATE">Create</option>
          <option value="UPDATE">Update</option>
          <option value="DELETE">Delete</option>
        </select>
        <select style={styles.select} value={filter.model_name}
          onChange={(e) => { setFilter({ ...filter, model_name: e.target.value }); setPage(1); }}>
          <option value="">All Models</option>
          <option value="Company">Company</option>
          <option value="Contact">Contact</option>
        </select>
      </div>

      {loading ? <p>Loading...</p> : (
        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <span>Action</span><span>Model</span>
            <span>Object</span><span>User</span><span>Time</span>
          </div>
          {logs.map((log) => (
            <div key={log.id} style={styles.row}>
              <span style={{ ...styles.badge, background: ACTION_COLORS[log.action] + '20', color: ACTION_COLORS[log.action] }}>
                {log.action}
              </span>
              <span>{log.model_name}</span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>{log.object_repr}</span>
              <span>{log.user_email}</span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
          {logs.length === 0 && (
            <p style={{ padding: '20px', color: '#64748b' }}>No activity logs found.</p>
          )}
        </div>
      )}

      <div style={styles.pagination}>
        <button style={styles.pageBtn} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span style={{ fontSize: '14px', color: '#64748b' }}>Page {page} of {totalPages || 1}</span>
        <button style={styles.pageBtn} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </Layout>
  );
}

const styles: Record<string, React.CSSProperties> = {
  title: { fontSize: '22px', color: '#1e293b', marginBottom: '20px' },
  filters: { display: 'flex', gap: '12px', marginBottom: '20px' },
  select: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' },
  table: { background: '#fff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1fr 1fr 2fr 2fr 2fr', padding: '12px 20px', background: '#f8fafc', fontWeight: 600, fontSize: '13px', color: '#64748b' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr 2fr 2fr 2fr', padding: '14px 20px', borderTop: '1px solid #f1f5f9', fontSize: '14px', alignItems: 'center' },
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, display: 'inline-block' },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '20px' },
  pageBtn: { padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', background: '#fff' },
};