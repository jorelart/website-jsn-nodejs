const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Helper untuk membuat file PDF sampel asli yang valid agar tombol unduh laporan langsung berfungsi
const createSamplePdf = (filePath, title, subtitle) => {
  const safeTitle = title.replace(/[()\\]/g, '');
  const safeSubtitle = subtitle.replace(/[()\\]/g, '');
  const streamContent = `BT
/F1 18 Tf
50 750 Td
(PT JSN Telekomunikasi Tbk) Tj
0 -30 Td
/F1 14 Tf
(${safeTitle}) Tj
0 -24 Td
/F1 11 Tf
(${safeSubtitle}) Tj
0 -35 Td
(Dokumen sampel resmi Corporate Web CMS - Investor Relations & Corporate Secretary.) Tj
ET`;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, pdf, 'utf8');
};

const ensureSampleReports = () => {
  const reportsDir = path.join(__dirname, '..', 'uploads', 'reports');
  createSamplePdf(
    path.join(reportsDir, 'sample-annual-report-2025.pdf'),
    'Annual Report 2025',
    'Accelerating Digital Infrastructure Resilience'
  );
  createSamplePdf(
    path.join(reportsDir, 'sample-financial-statement-2026.pdf'),
    'Consolidated Financial Statements Q3 2026',
    'Reviewed Quarterly Financial Report'
  );
  createSamplePdf(
    path.join(reportsDir, 'sample-sustainability-report-2025.pdf'),
    'Sustainability & ESG Report 2025',
    'Green Fiber Initiative & Digital Inclusion'
  );
  console.log('📄 File PDF laporan sampel berhasil dibuat di /backend/uploads/reports/');
};

const ensureBilingualColumns = async (connection) => {
  const columnsByTable = {
    site_settings: {
      logo_light_url: 'VARCHAR(255) DEFAULT NULL',
      logo_dark_url: 'VARCHAR(255) DEFAULT NULL',
      favicon_url: 'VARCHAR(255) DEFAULT NULL',
      meta_title: 'VARCHAR(255) DEFAULT NULL',
      meta_description: 'TEXT DEFAULT NULL',
      meta_keywords: 'TEXT DEFAULT NULL',
      robots_txt: 'MEDIUMTEXT DEFAULT NULL',
      ads_txt: 'MEDIUMTEXT DEFAULT NULL',
      company_tagline_en: 'VARCHAR(255) DEFAULT NULL',
      hero_cta_secondary_en: "VARCHAR(80) DEFAULT 'Contact Us'",
      stat_1_label_en: 'VARCHAR(100) DEFAULT NULL',
      stat_2_label_en: 'VARCHAR(100) DEFAULT NULL',
      stat_3_label_en: 'VARCHAR(100) DEFAULT NULL',
      stat_4_label_en: 'VARCHAR(100) DEFAULT NULL',
      about_title_en: 'VARCHAR(255) DEFAULT NULL',
      about_summary_en: 'TEXT DEFAULT NULL',
      about_button_text_en: 'VARCHAR(80) DEFAULT NULL'
    },
    business_pillars: {
      title_en: 'VARCHAR(150) DEFAULT NULL',
      short_description_en: 'TEXT DEFAULT NULL',
      full_description_en: 'TEXT DEFAULT NULL',
      features_en: 'JSON DEFAULT NULL'
    },
    corporate_reports: {
      title_en: 'VARCHAR(200) DEFAULT NULL',
      description_en: 'TEXT DEFAULT NULL'
    },
    articles: {
      title_en: 'VARCHAR(255) DEFAULT NULL',
      excerpt_en: 'TEXT DEFAULT NULL',
      content_en: 'LONGTEXT DEFAULT NULL'
    },
    hero_slides: {
      badge_en: 'VARCHAR(150) DEFAULT NULL',
      title_en: 'VARCHAR(255) DEFAULT NULL',
      subtitle_en: 'TEXT DEFAULT NULL',
      cta_primary_text_en: "VARCHAR(80) DEFAULT 'Explore Our Business'"
    },
    coverage_points: { description_en: 'TEXT DEFAULT NULL' }
  };

  for (const [table, columns] of Object.entries(columnsByTable)) {
    const [existingColumns] = await connection.query(`SHOW COLUMNS FROM \`${table}\``);
    const existingNames = new Set(existingColumns.map((column) => column.Field));
    for (const [column, definition] of Object.entries(columns)) {
      if (!existingNames.has(column)) {
        await connection.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
      }
    }
  }
};

const databaseHasCmsData = async (connection) => {
  const tables = [
    'admins',
    'site_settings',
    'business_pillars',
    'corporate_reports',
    'articles',
    'leads',
    'hero_slides',
    'coverage_points',
    'partners'
  ];

  for (const table of tables) {
    const [[row]] = await connection.query(`SELECT COUNT(*) AS total FROM \`${table}\``);
    if (row.total > 0) return true;
  }
  return false;
};

async function initDatabase() {
  const migrateOnly = process.argv.includes('--migrate-only');
  if (!migrateOnly) ensureSampleReports();

  if (process.argv.includes('--files-only')) {
    return;
  }

  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });

    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Menyiapkan skema database CMS...');
    const firstSeedIndex = sql.search(/INSERT INTO\s+`admins`/i);
    if (firstSeedIndex < 0) throw new Error('Seed data section was not found in schema.sql.');
    await connection.query(sql.slice(0, firstSeedIndex));
    await ensureBilingualColumns(connection);
    if (migrateOnly) {
      console.log('Migrasi skema selesai; data seed tidak diubah.');
      return;
    }
    if (!(await databaseHasCmsData(connection))) {
      await connection.query(sql.slice(firstSeedIndex));
    } else {
      console.log('Data CMS terdeteksi; seeder awal dilewati untuk menjaga data yang ada.');
    }
    console.log('Database jsn_telco_cms siap digunakan.');
  } catch (error) {
    console.error('❌ Gagal menginisialisasi database MySQL:', error.message);
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}

initDatabase();
