const ensureTranslationTables = async (connection) => {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS article_translations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      article_id INT NOT NULL,
      locale ENUM('id', 'en') NOT NULL,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL DEFAULT 'Press Release',
      excerpt TEXT NOT NULL,
      content LONGTEXT NOT NULL,
      thumbnail_url VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_article_translation_locale (article_id, locale),
      UNIQUE KEY uq_article_translation_slug (locale, slug),
      CONSTRAINT fk_article_translation_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await connection.query(`
    CREATE TABLE IF NOT EXISTS hero_slide_translations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      hero_slide_id INT NOT NULL,
      locale ENUM('id', 'en') NOT NULL,
      badge VARCHAR(150) DEFAULT NULL,
      title VARCHAR(255) NOT NULL,
      subtitle TEXT NOT NULL,
      cta_primary_text VARCHAR(80) DEFAULT NULL,
      cta_primary_link VARCHAR(255) DEFAULT NULL,
      image_url VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_hero_slide_translation_locale (hero_slide_id, locale),
      CONSTRAINT fk_hero_slide_translation_slide FOREIGN KEY (hero_slide_id) REFERENCES hero_slides(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await connection.query(`
    CREATE TABLE IF NOT EXISTS business_pillar_translations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      business_pillar_id INT NOT NULL,
      locale ENUM('id', 'en') NOT NULL,
      title VARCHAR(150) NOT NULL,
      slug VARCHAR(150) NOT NULL,
      short_description TEXT NOT NULL,
      full_description TEXT DEFAULT NULL,
      features JSON DEFAULT NULL,
      detail_url VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_business_pillar_translation_locale (business_pillar_id, locale),
      UNIQUE KEY uq_business_pillar_translation_slug (locale, slug),
      CONSTRAINT fk_business_pillar_translation_pillar FOREIGN KEY (business_pillar_id) REFERENCES business_pillars(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
};

const getColumns = async (connection, table) => {
  const [rows] = await connection.query(`SHOW COLUMNS FROM \`${table}\``);
  return new Set(rows.map((row) => row.Field));
};

const migrateArticleTranslations = async (connection) => {
  const columns = await getColumns(connection, 'articles');
  if (!columns.has('title')) return;

  await connection.query(`
    INSERT IGNORE INTO article_translations
      (article_id, locale, title, slug, category, excerpt, content, thumbnail_url)
    SELECT id, 'id', title, slug, category, excerpt, content, thumbnail_url FROM articles
  `);

  if (columns.has('title_en')) {
    await connection.query(`
      INSERT IGNORE INTO article_translations
        (article_id, locale, title, slug, category, excerpt, content, thumbnail_url)
      SELECT id, 'en', COALESCE(NULLIF(title_en, ''), title), slug,
        category, COALESCE(NULLIF(excerpt_en, ''), excerpt),
        COALESCE(NULLIF(content_en, ''), content), thumbnail_url
      FROM articles
      WHERE COALESCE(title_en, '') <> '' OR COALESCE(excerpt_en, '') <> '' OR COALESCE(content_en, '') <> ''
    `);
  }
};

const migrateHeroTranslations = async (connection) => {
  const columns = await getColumns(connection, 'hero_slides');
  if (!columns.has('title')) return;

  await connection.query(`
    INSERT IGNORE INTO hero_slide_translations
      (hero_slide_id, locale, badge, title, subtitle, cta_primary_text, cta_primary_link, image_url)
    SELECT id, 'id', badge, title, subtitle, cta_primary_text, cta_primary_link, image_url FROM hero_slides
  `);

  if (columns.has('title_en')) {
    await connection.query(`
      INSERT IGNORE INTO hero_slide_translations
        (hero_slide_id, locale, badge, title, subtitle, cta_primary_text, cta_primary_link, image_url)
      SELECT id, 'en', COALESCE(NULLIF(badge_en, ''), badge), COALESCE(NULLIF(title_en, ''), title),
        COALESCE(NULLIF(subtitle_en, ''), subtitle), COALESCE(NULLIF(cta_primary_text_en, ''), cta_primary_text),
        cta_primary_link, image_url
      FROM hero_slides
      WHERE COALESCE(badge_en, '') <> '' OR COALESCE(title_en, '') <> '' OR COALESCE(subtitle_en, '') <> '' OR COALESCE(cta_primary_text_en, '') <> ''
    `);
  }
};

const migratePillarTranslations = async (connection) => {
  const columns = await getColumns(connection, 'business_pillars');
  if (!columns.has('title')) return;

  await connection.query(`
    INSERT IGNORE INTO business_pillar_translations
      (business_pillar_id, locale, title, slug, short_description, full_description, features, detail_url)
    SELECT id, 'id', title, slug, short_description, full_description, features, detail_url FROM business_pillars
  `);

  if (columns.has('title_en')) {
    await connection.query(`
      INSERT IGNORE INTO business_pillar_translations
        (business_pillar_id, locale, title, slug, short_description, full_description, features, detail_url)
      SELECT id, 'en', COALESCE(NULLIF(title_en, ''), title), slug,
        COALESCE(NULLIF(short_description_en, ''), short_description),
        COALESCE(NULLIF(full_description_en, ''), full_description),
        COALESCE(features_en, features), detail_url
      FROM business_pillars
      WHERE COALESCE(title_en, '') <> '' OR COALESCE(short_description_en, '') <> ''
        OR COALESCE(full_description_en, '') <> '' OR features_en IS NOT NULL
    `);
  }
};

const dropLegacyColumns = async (connection, table, columnsToDrop) => {
  const columns = await getColumns(connection, table);
  for (const column of columnsToDrop) {
    if (columns.has(column)) {
      await connection.query(`ALTER TABLE \`${table}\` DROP COLUMN \`${column}\``);
    }
  }
};

const migrateContentTranslations = async (connection) => {
  await ensureTranslationTables(connection);
  await migrateArticleTranslations(connection);
  await migrateHeroTranslations(connection);
  await migratePillarTranslations(connection);

  await dropLegacyColumns(connection, 'articles', [
    'title', 'title_en', 'slug', 'category', 'excerpt', 'excerpt_en', 'content', 'content_en', 'thumbnail_url'
  ]);
  await dropLegacyColumns(connection, 'hero_slides', [
    'badge', 'badge_en', 'title', 'title_en', 'subtitle', 'subtitle_en',
    'cta_primary_text', 'cta_primary_text_en', 'cta_primary_link', 'image_url'
  ]);
  await dropLegacyColumns(connection, 'business_pillars', [
    'title', 'title_en', 'slug', 'short_description', 'short_description_en',
    'full_description', 'full_description_en', 'features', 'features_en', 'detail_url'
  ]);
};

module.exports = migrateContentTranslations;
