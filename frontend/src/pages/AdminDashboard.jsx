import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import api from '../utils/api';

export default function AdminDashboard() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [certs, setCerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchCerts = useCallback(async () => {
    try {
      const { data } = await api.get(`/certificates?page=${page}&limit=10&search=${search}`);
      setCerts(data.certs);
      setTotal(data.total);
      setPages(data.pages);
    } catch {
      toast.error('Failed to load certificates');
    }
  }, [page, search]);

  useEffect(() => { fetchCerts(); }, [fetchCerts]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select an Excel file');
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      const { data } = await api.post('/certificates/upload', formData);
      toast.success(data.message);
      setFile(null);
      e.target.reset();
      fetchCerts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this certificate?')) return;
    try {
      await api.delete(`/certificates/${id}`);
      toast.success('Certificate deleted');
      fetchCerts();
    } catch {
      toast.error('Delete failed');
    }
  };

  const fmt = (d) => new Date(d).toLocaleDateString();

  return (
    <div className="page admin-page">
      <h1>Admin Dashboard</h1>

      <div className="admin-card">
        <h3>📤 Upload Certificates via Excel</h3>
        <p className="hint">Required columns: <code>certificateId, studentName, domain, startDate, endDate</code></p>
        <form onSubmit={handleUpload} className="upload-form">
          <input type="file" accept=".xlsx,.xls"
            onChange={(e) => setFile(e.target.files[0])} required />
          <button type="submit" className="btn-primary" disabled={uploading}>
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>

      <div className="admin-card">
        <div className="table-header">
          <h3>📋 Certificates ({total})</h3>
          <input type="text" placeholder="Search by name or ID..."
            value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="search-input small" />
        </div>

        {certs.length === 0 ? (
          <p className="empty">No certificates found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Student Name</th>
                  <th>Domain</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {certs.map((c) => (
                  <tr key={c._id}>
                    <td><code>{c.certificateId}</code></td>
                    <td>{c.studentName}</td>
                    <td>{c.domain}</td>
                    <td>{fmt(c.startDate)}</td>
                    <td>{fmt(c.endDate)}</td>
                    <td>
                      <button onClick={() => handleDelete(c._id)} className="btn-danger">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span>Page {page} of {pages}</span>
            <button disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
