/**
 * DELO Platform - Database Seed Script
 * Запуск: node backend/scripts/seed.js
 */

const { Pool } = require('pg');
require('dotenv').config({ path: './backend/.env' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Или используйте отдельные переменные:
  // host: process.env.PGHOST,
  // port: process.env.PGPORT,
  // database: process.env.PGDATABASE,
  // user: process.env.PGUSER,
  // password: process.env.PGPASSWORD,
});

const categories = [
  { name: 'IT и разработка', description: 'Веб-разработка, мобильные приложения, программирование, DevOps', icon: 'code' },
  { name: 'Дизайн', description: 'Графический дизайн, UI/UX, иллюстрации, 3D-моделирование', icon: 'palette' },
  { name: 'Маркетинг и реклама', description: 'SMM, SEO, контекстная реклама, копирайтинг', icon: 'megaphone' },
  { name: 'Ремонт и строительство', description: 'Ремонт квартир, сантехника, электрика, отделка', icon: 'hammer' },
  { name: 'Доставка и перевозки', description: 'Курьерская доставка, грузоперевозки, переезды', icon: 'truck' },
  { name: 'Уборка и клининг', description: 'Уборка квартир, офисов, химчистка мебели', icon: 'sparkles' },
  { name: 'Репетиторство и обучение', description: 'Языки, школьные предметы, подготовка к экзаменам', icon: 'graduation-cap' },
  { name: 'Красота и здоровье', description: 'Парикмахеры, маникюр, массаж, фитнес-тренеры', icon: 'heart' },
  { name: 'Юридические услуги', description: 'Консультации, составление документов, представительство', icon: 'scale' },
  { name: 'Бухгалтерия и финансы', description: 'Бухучет, налоги, аудит, финансовое планирование', icon: 'calculator' },
  { name: 'Фото и видео', description: 'Фотосъемка, видеосъемка, монтаж, обработка', icon: 'camera' },
  { name: 'Организация мероприятий', description: 'Свадьбы, корпоративы, дни рождения', icon: 'party-popper' },
  { name: 'Ремонт техники', description: 'Компьютеры, телефоны, бытовая техника', icon: 'wrench' },
  { name: 'Авто услуги', description: 'Ремонт авто, автомойка, эвакуатор, такси', icon: 'car' },
  { name: 'Другое', description: 'Прочие услуги и задачи', icon: 'help-circle' },
];

async function seed() {
  console.log('🌱 Начинаем заполнение базы данных...\n');

  try {
    // Проверка подключения
    const client = await pool.connect();
    console.log('✅ Подключение к базе данных установлено\n');

    // Проверка существующих категорий
    const existingCategories = await client.query('SELECT COUNT(*) FROM categories');
    const count = parseInt(existingCategories.rows[0].count);

    if (count > 0) {
      console.log(`⚠️  В базе уже есть ${count} категорий.`);
      console.log('   Пропускаем создание категорий.\n');
    } else {
      // Добавление категорий
      console.log('📁 Добавление категорий...');
      
      for (const category of categories) {
        await client.query(
          `INSERT INTO categories (id, name, description, icon) 
           VALUES (gen_random_uuid(), $1, $2, $3)
           ON CONFLICT DO NOTHING`,
          [category.name, category.description, category.icon]
        );
        console.log(`   ✅ ${category.name}`);
      }
      
      console.log(`\n✅ Добавлено ${categories.length} категорий\n`);
    }

    // Вывод статистики
    const stats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM categories) as categories,
        (SELECT COUNT(*) FROM tasks) as tasks,
        (SELECT COUNT(*) FROM offers) as offers,
        (SELECT COUNT(*) FROM reviews) as reviews
    `);

    console.log('📊 Статистика базы данных:');
    console.log(`   Пользователей: ${stats.rows[0].users}`);
    console.log(`   Категорий: ${stats.rows[0].categories}`);
    console.log(`   Задач: ${stats.rows[0].tasks}`);
    console.log(`   Откликов: ${stats.rows[0].offers}`);
    console.log(`   Отзывов: ${stats.rows[0].reviews}`);

    client.release();
    console.log('\n🎉 Seed завершён успешно!');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
