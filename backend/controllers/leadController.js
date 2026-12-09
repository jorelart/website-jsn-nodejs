const pool = require('../config/db');

exports.createLead = async (req, res) => {
  try {
    const {
      submission_type = 'Service Registration',
      company_name,
      industry = '',
      company_size = '',
      company_address = '',
      pic_name,
      pic_role = '',
      pic_email,
      pic_phone,
      interested_pillar = 'Enterprise',
      estimated_bandwidth = '',
      notes = ''
    } = req.body;

    if (!company_name || !pic_name || !pic_email || !pic_phone) {
      return res.status(400).json({
        success: false,
        message: 'Nama perusahaan, nama PIC, email, dan nomor telepon wajib diisi.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO leads
        (submission_type, company_name, industry, company_size, company_address, pic_name, pic_role, pic_email, pic_phone, interested_pillar, estimated_bandwidth, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        submission_type,
        company_name.trim(),
        industry,
        company_size,
        company_address,
        pic_name.trim(),
        pic_role,
        pic_email.trim(),
        pic_phone.trim(),
        interested_pillar,
        estimated_bandwidth,
        notes
      ]
    );

    const [created] = await pool.query('SELECT * FROM leads WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Terima kasih! Permohonan Anda telah kami terima dan tim Account Executive kami akan segera menghubungi Anda.',
      data: created[0]
    });
  } catch (error) {
    console.error('Create Lead Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengirim formulir pendaftaran.'
    });
  }
};

exports.getAllLeads = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM leads ORDER BY created_at DESC');
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get Leads Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar pesan & pendaftaran masuk.'
    });
  }
};

exports.updateLeadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const validStatuses = ['New', 'Contacted', 'Qualified', 'Closed'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status tidak valid.'
      });
    }

    const [result] = await pool.query('UPDATE leads SET status = ? WHERE id = ?', [status, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Data lead tidak ditemukan.' });
    }

    const [updated] = await pool.query('SELECT * FROM leads WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Status lead berhasil diperbarui.',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update Lead Status Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui status lead.'
    });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM leads WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Data lead tidak ditemukan.' });
    }

    return res.json({
      success: true,
      message: 'Data lead berhasil dihapus.'
    });
  } catch (error) {
    console.error('Delete Lead Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus data lead.'
    });
  }
};
