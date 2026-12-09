const pool = require('../config/db');

const formatPoint = (row) => ({
  ...row,
  latitude: Number(row.latitude),
  longitude: Number(row.longitude)
});

exports.getAllPoints = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM coverage_points ORDER BY id ASC');
    return res.json({
      success: true,
      data: rows.map(formatPoint)
    });
  } catch (error) {
    console.error('Get Coverage Points Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat data titik jangkauan jaringan.'
    });
  }
};

exports.createPoint = async (req, res) => {
  try {
    const {
      city_name,
      province,
      latitude,
      longitude,
      homepasses = '100,000+',
      backbone_capacity = '400 Gbps DWDM',
      status = 'Active',
      description = '',
      description_en = ''
    } = req.body;

    if (!city_name || !province || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Nama kota, provinsi, latitude, dan longitude wajib diisi.'
      });
    }

    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      return res.status(400).json({
        success: false,
        message: 'Koordinat latitude dan longitude harus berupa angka desimal.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO coverage_points
        (city_name, province, latitude, longitude, homepasses, backbone_capacity, status, description, description_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        city_name.trim(),
        province.trim(),
        latNum,
        lngNum,
        homepasses.trim() || '100,000+',
        backbone_capacity.trim() || '400 Gbps DWDM',
        ['Active', 'Expanding', 'Planned'].includes(status) ? status : 'Active',
        description,
        description_en
      ]
    );

    const [created] = await pool.query('SELECT * FROM coverage_points WHERE id = ?', [
      result.insertId
    ]);
    return res.status(201).json({
      success: true,
      message: 'Titik kota / POP jaringan berhasil ditambahkan.',
      data: formatPoint(created[0])
    });
  } catch (error) {
    console.error('Create Coverage Point Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan titik cakupan jaringan.'
    });
  }
};

exports.updatePoint = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM coverage_points WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Titik cakupan jaringan tidak ditemukan.'
      });
    }

    const current = existing[0];
    const {
      city_name,
      province,
      latitude,
      longitude,
      homepasses,
      backbone_capacity,
      status,
      description,
      description_en
    } = req.body;

    const latNum = latitude !== undefined ? Number(latitude) : Number(current.latitude);
    const lngNum = longitude !== undefined ? Number(longitude) : Number(current.longitude);

    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      return res.status(400).json({
        success: false,
        message: 'Koordinat latitude dan longitude harus berupa angka desimal.'
      });
    }

    await pool.query(
      `UPDATE coverage_points SET
        city_name = ?,
        province = ?,
        latitude = ?,
        longitude = ?,
        homepasses = ?,
        backbone_capacity = ?,
        status = ?,
        description = ?,
        description_en = ?
      WHERE id = ?`,
      [
        city_name !== undefined ? city_name.trim() : current.city_name,
        province !== undefined ? province.trim() : current.province,
        latNum,
        lngNum,
        homepasses !== undefined ? homepasses.trim() : current.homepasses,
        backbone_capacity !== undefined ? backbone_capacity.trim() : current.backbone_capacity,
        status !== undefined && ['Active', 'Expanding', 'Planned'].includes(status)
          ? status
          : current.status,
        description !== undefined ? description : current.description,
        description_en !== undefined ? description_en : current.description_en,
        id
      ]
    );

    const [updated] = await pool.query('SELECT * FROM coverage_points WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Titik kota / POP jaringan berhasil diperbarui.',
      data: formatPoint(updated[0])
    });
  } catch (error) {
    console.error('Update Coverage Point Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui titik cakupan jaringan.'
    });
  }
};

exports.deletePoint = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM coverage_points WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Titik cakupan jaringan tidak ditemukan.'
      });
    }

    return res.json({
      success: true,
      message: 'Titik cakupan jaringan berhasil dihapus.'
    });
  } catch (error) {
    console.error('Delete Coverage Point Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus titik cakupan jaringan.'
    });
  }
};
