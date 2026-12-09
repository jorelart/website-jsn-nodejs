const pool = require('../config/db');

exports.getSettings = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Konfigurasi situs belum tersedia.'
      });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Get Settings Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil pengaturan situs.'
    });
  }
};

exports.getRobotsTxt = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT robots_txt FROM site_settings WHERE id = 1 LIMIT 1');
    const content = rows[0]?.robots_txt || 'User-agent: *\nAllow: /\n';
    res.type('text/plain').set('Cache-Control', 'public, max-age=300').send(content);
  } catch (error) {
    console.error('Get robots.txt Error:', error);
    res.type('text/plain').status(500).send('');
  }
};

exports.getAdsTxt = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT ads_txt FROM site_settings WHERE id = 1 LIMIT 1');
    const content = rows[0]?.ads_txt?.trim();
    if (!content) return res.status(404).type('text/plain').send('');
    return res.type('text/plain').set('Cache-Control', 'public, max-age=300').send(content);
  } catch (error) {
    console.error('Get ads.txt Error:', error);
    return res.type('text/plain').status(500).send('');
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const {
      company_name,
      logo_light_url,
      logo_dark_url,
      favicon_url,
      meta_title,
      meta_description,
      meta_keywords,
      robots_txt,
      ads_txt,
      company_tagline,
      company_tagline_en,
      hero_badge,
      hero_title,
      hero_subtitle,
      hero_cta_primary,
      hero_cta_secondary,
      hero_cta_secondary_en,
      hero_image_url,
      stat_1_value,
      stat_1_label,
      stat_1_label_en,
      stat_2_value,
      stat_2_label,
      stat_2_label_en,
      stat_3_value,
      stat_3_label,
      stat_3_label_en,
      stat_4_value,
      stat_4_label,
      stat_4_label_en,
      about_title,
      about_title_en,
      about_summary,
      about_summary_en,
      about_button_text,
      about_button_text_en,
      about_button_link,
      about_image_url,
      footer_address,
      footer_email,
      footer_phone,
      footer_copyright
    } = req.body;

    let finalHeroImage = hero_image_url;
    let finalAboutImage = about_image_url;
    let finalLogoLight = logo_light_url;
    let finalLogoDark = logo_dark_url;
    let finalFavicon = favicon_url;

    if (req.files?.logo_light?.[0]) {
      finalLogoLight = `/uploads/images/${req.files.logo_light[0].filename}`;
    }
    if (req.files?.logo_dark?.[0]) {
      finalLogoDark = `/uploads/images/${req.files.logo_dark[0].filename}`;
    }
    if (req.files?.favicon?.[0]) {
      finalFavicon = `/uploads/images/${req.files.favicon[0].filename}`;
    }

    if (req.files?.hero_image?.[0]) {
      finalHeroImage = `/uploads/images/${req.files.hero_image[0].filename}`;
    } else if (req.file) {
      finalHeroImage = `/uploads/images/${req.file.filename}`;
    }

    if (req.files?.about_image?.[0]) {
      finalAboutImage = `/uploads/images/${req.files.about_image[0].filename}`;
    }

    await pool.query(
      `UPDATE site_settings SET
        company_name = COALESCE(?, company_name),
        logo_light_url = COALESCE(?, logo_light_url),
        logo_dark_url = COALESCE(?, logo_dark_url),
        favicon_url = COALESCE(?, favicon_url),
        meta_title = COALESCE(?, meta_title),
        meta_description = COALESCE(?, meta_description),
        meta_keywords = COALESCE(?, meta_keywords),
        robots_txt = COALESCE(?, robots_txt),
        ads_txt = COALESCE(?, ads_txt),
        company_tagline = COALESCE(?, company_tagline),
        company_tagline_en = COALESCE(?, company_tagline_en),
        hero_badge = COALESCE(?, hero_badge),
        hero_title = COALESCE(?, hero_title),
        hero_subtitle = COALESCE(?, hero_subtitle),
        hero_cta_primary = COALESCE(?, hero_cta_primary),
        hero_cta_secondary = COALESCE(?, hero_cta_secondary),
        hero_cta_secondary_en = COALESCE(?, hero_cta_secondary_en),
        hero_image_url = COALESCE(?, hero_image_url),
        stat_1_value = COALESCE(?, stat_1_value),
        stat_1_label = COALESCE(?, stat_1_label),
        stat_1_label_en = COALESCE(?, stat_1_label_en),
        stat_2_value = COALESCE(?, stat_2_value),
        stat_2_label = COALESCE(?, stat_2_label),
        stat_2_label_en = COALESCE(?, stat_2_label_en),
        stat_3_value = COALESCE(?, stat_3_value),
        stat_3_label = COALESCE(?, stat_3_label),
        stat_3_label_en = COALESCE(?, stat_3_label_en),
        stat_4_value = COALESCE(?, stat_4_value),
        stat_4_label = COALESCE(?, stat_4_label),
        stat_4_label_en = COALESCE(?, stat_4_label_en),
        about_title = COALESCE(?, about_title),
        about_title_en = COALESCE(?, about_title_en),
        about_summary = COALESCE(?, about_summary),
        about_summary_en = COALESCE(?, about_summary_en),
        about_button_text = COALESCE(?, about_button_text),
        about_button_text_en = COALESCE(?, about_button_text_en),
        about_button_link = COALESCE(?, about_button_link),
        about_image_url = COALESCE(?, about_image_url),
        footer_address = COALESCE(?, footer_address),
        footer_email = COALESCE(?, footer_email),
        footer_phone = COALESCE(?, footer_phone),
        footer_copyright = COALESCE(?, footer_copyright)
      WHERE id = 1`,
      [
        company_name,
        finalLogoLight,
        finalLogoDark,
        finalFavicon,
        meta_title,
        meta_description,
        meta_keywords,
        robots_txt,
        ads_txt,
        company_tagline,
        company_tagline_en,
        hero_badge,
        hero_title,
        hero_subtitle,
        hero_cta_primary,
        hero_cta_secondary,
        hero_cta_secondary_en,
        finalHeroImage,
        stat_1_value,
        stat_1_label,
        stat_1_label_en,
        stat_2_value,
        stat_2_label,
        stat_2_label_en,
        stat_3_value,
        stat_3_label,
        stat_3_label_en,
        stat_4_value,
        stat_4_label,
        stat_4_label_en,
        about_title,
        about_title_en,
        about_summary,
        about_summary_en,
        about_button_text,
        about_button_text_en,
        about_button_link,
        finalAboutImage,
        footer_address,
        footer_email,
        footer_phone,
        footer_copyright
      ]
    );

    const [updated] = await pool.query('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
    return res.json({
      success: true,
      message: 'Pengaturan situs berhasil diperbarui.',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update Settings Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui pengaturan situs.'
    });
  }
};
