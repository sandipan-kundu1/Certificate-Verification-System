const ExcelJS = require('exceljs');
const path = require('path');

async function generate() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Certificates');

  sheet.columns = [
    { header: 'certificateId', key: 'certificateId', width: 20 },
    { header: 'studentName',   key: 'studentName',   width: 25 },
    { header: 'domain',        key: 'domain',         width: 25 },
    { header: 'startDate',     key: 'startDate',      width: 15 },
    { header: 'endDate',       key: 'endDate',        width: 15 },
  ];

  const samples = [
    { certificateId: 'CERT-2024-001', studentName: 'Alice Johnson',   domain: 'Web Development',      startDate: '2024-01-15', endDate: '2024-04-15' },
    { certificateId: 'CERT-2024-002', studentName: 'Bob Smith',       domain: 'Data Science',         startDate: '2024-02-01', endDate: '2024-05-01' },
    { certificateId: 'CERT-2024-003', studentName: 'Carol Williams',  domain: 'Machine Learning',     startDate: '2024-03-10', endDate: '2024-06-10' },
    { certificateId: 'CERT-2024-004', studentName: 'David Brown',     domain: 'Cloud Computing',      startDate: '2024-01-20', endDate: '2024-04-20' },
    { certificateId: 'CERT-2024-005', studentName: 'Eva Martinez',    domain: 'Cybersecurity',        startDate: '2024-04-01', endDate: '2024-07-01' },
  ];

  samples.forEach(row => sheet.addRow(row));

  // Style header row
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = {
    type: 'pattern', pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' },
  };
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

  const outPath = path.join(__dirname, 'sample_certificates.xlsx');
  await workbook.xlsx.writeFile(outPath);
  console.log(`Sample Excel created: ${outPath}`);
}

generate().catch(console.error);
