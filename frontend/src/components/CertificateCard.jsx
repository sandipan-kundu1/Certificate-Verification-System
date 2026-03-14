import { forwardRef } from 'react';

const CertificateCard = forwardRef(({ cert }, ref) => {
  const fmt = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="certificate-wrapper" ref={ref}>
      <div className="certificate">
        <div className="cert-border">
          <div className="cert-header">
            <div className="cert-logo">🎓</div>
            <h1>Certificate of Completion</h1>
            <p className="cert-subtitle">This is to certify that</p>
          </div>
          <div className="cert-body">
            <h2 className="cert-name">{cert.studentName}</h2>
            <p className="cert-text">has successfully completed the internship program in</p>
            <h3 className="cert-domain">{cert.domain}</h3>
            <p className="cert-text">
              from <strong>{fmt(cert.startDate)}</strong> to <strong>{fmt(cert.endDate)}</strong>
            </p>
          </div>
          <div className="cert-footer">
            <div className="cert-sig">
              <div className="sig-line"></div>
              <p>Authorized Signatory</p>
            </div>
            <div className="cert-id">
              <p>Certificate ID</p>
              <strong>{cert.certificateId}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

CertificateCard.displayName = 'CertificateCard';
export default CertificateCard;
