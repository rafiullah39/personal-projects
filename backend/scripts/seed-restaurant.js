const { PrismaClient } = require('@prisma/client');
if (!process.env.DATABASE_URL) { console.error('Set DATABASE_URL for a local development database.'); process.exit(1); }
const db = new PrismaClient();
const sample = [
  { category: 'Small plates', dishes: [
    ['Charred Carrots', 'charred-carrots', 'Whipped labneh, toasted pistachio, and a hint of orange blossom.', 1600],
    ['Burrata & Stone Fruit', 'burrata-stone-fruit', 'Creamy burrata with ripe seasonal fruit, basil, and aged balsamic.', 1900],
  ] },
  { category: 'Mains', dishes: [
    ['Saffron Risotto', 'saffron-risotto', 'Slow-stirred rice with saffron, parmesan, and delicate herbs.', 2900],
    ['Herb-Roasted Chicken', 'herb-roasted-chicken', 'Crisp-skinned chicken, lemon jus, and market vegetables.', 3400],
    ['Wild Mushroom Pappardelle', 'wild-mushroom-pappardelle', 'Wide ribbons of pasta with woodland mushrooms and thyme.', 2700],
  ] },
  { category: 'Desserts', dishes: [
    ['Dark Chocolate Torte', 'dark-chocolate-torte', 'Rich chocolate, cultured cream, and a touch of sea salt.', 1400],
    ['Citrus Olive Oil Cake', 'citrus-olive-oil-cake', 'Tender cake with seasonal citrus and lightly whipped cream.', 1300],
  ] },
];
(async () => {
  for (const [sortOrder, section] of sample.entries()) {
    const category = await db.menuCategory.upsert({ where: { name: section.category }, create: { name: section.category, sortOrder }, update: { sortOrder } });
    for (const [name, slug, description, priceCents] of section.dishes) {
      await db.dish.upsert({ where: { slug }, create: { name, slug, description, priceCents, categoryId: category.id }, update: {} });
    }
  }
  console.log('Development menu sample seeded. Review and replace before a client launch.');
})().finally(() => db.$disconnect());
