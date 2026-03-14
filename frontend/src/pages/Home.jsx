import { useState, useRef } from 'react';
import { toast } from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import api from '../utils/api';
import CertificateCard from '../components/CertificateCard';

export default function Home() {
  const [certId, setCertId] = useState('');
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!certId.trim()) return toast.error('Please enter a Certificate ID');
    setLoading(true);
    setCert(null);
    try {
      const { data } = await api.get(`/certificates/search?id=${certId.trim()}`);
      setCert(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Certificate not found');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`certificate-${cert.certificateId}.pdf`);
      toast.success('Certificate downloaded!');
    } catch {
      toast.error('Download failed. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="page">
      <div className="hero">
        <h1>Verify Your Certificate</h1>
        <p>Enter your Certificate ID to view and download your internship certificate</p>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Enter Certificate ID (e.g. CERT-2024-001)"
            value={certId}
            onChange={(e) => setCertId(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {cert && (
        <div className="cert-result">
          <CertificateCard cert={cert} ref={certRef} />
          <button onClick={handleDownload} className="btn-download" disabled={downloading}>
            {downloading ? 'Generating PDF...' : '⬇ Download Certificate (PDF)'}
          </button>
        </div>
      )}
    </div>
  );
}
