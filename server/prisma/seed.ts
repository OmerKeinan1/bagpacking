import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.item.deleteMany();
  await prisma.preFlightTask.deleteMany();
  await prisma.category.deleteMany();
  await prisma.template.deleteMany();

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Clothing', type: 'packing', sortOrder: 1 } }),
    prisma.category.create({ data: { name: 'Toiletries', type: 'packing', sortOrder: 2 } }),
    prisma.category.create({ data: { name: 'Electronics', type: 'packing', sortOrder: 3 } }),
    prisma.category.create({ data: { name: 'Documents', type: 'packing', sortOrder: 4 } }),
    prisma.category.create({ data: { name: 'Medications', type: 'packing', sortOrder: 5 } }),
    prisma.category.create({ data: { name: 'Accessories', type: 'packing', sortOrder: 6 } }),
    prisma.category.create({ data: { name: 'Entertainment', type: 'packing', sortOrder: 7 } }),
  ]);

  const [clothing, toiletries, electronics, documents, medications, accessories] = categories;

  // Create templates
  const templates = await Promise.all([
    prisma.template.create({ data: { name: 'Beach Vacation', tripType: 'beach' } }),
    prisma.template.create({ data: { name: 'City Break', tripType: 'city' } }),
    prisma.template.create({ data: { name: 'Mountain Trip', tripType: 'mountains' } }),
    prisma.template.create({ data: { name: 'Business Trip', tripType: 'business' } }),
    prisma.template.create({ data: { name: 'Camping', tripType: 'camping' } }),
    prisma.template.create({ data: { name: 'Road Trip', tripType: 'road_trip' } }),
  ]);

  const [beach, city, , business] = templates;

  // Universal essential items (no template - included in all trips)
  // Note: Quantities here are base values - they get scaled by trip duration in packing.service.ts
  await prisma.item.createMany({
    data: [
      // Clothing essentials (quantities are base values, scaled by trip duration)
      { name: 'Underwear', categoryId: clothing.id, templateId: null, essential: true, quantity: 7 },
      { name: 'Socks', categoryId: clothing.id, templateId: null, essential: true, quantity: 7 },
      { name: 'T-shirts/Tops', categoryId: clothing.id, templateId: null, essential: true, quantity: 5 },
      { name: 'Pants/Trousers', categoryId: clothing.id, templateId: null, essential: true, quantity: 3 },
      { name: 'Shorts', categoryId: clothing.id, templateId: null, essential: false, quantity: 2 },
      { name: 'Pajamas', categoryId: clothing.id, templateId: null, essential: true, quantity: 2 },
      { name: 'Light jacket or sweater', categoryId: clothing.id, templateId: null, essential: true },
      { name: 'Comfortable walking shoes', categoryId: clothing.id, templateId: null, essential: true },
      
      // Toiletries essentials
      { name: 'Toothbrush & toothpaste', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Shampoo & conditioner', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Body wash or soap', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Deodorant', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Face wash', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Moisturizer', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Razor & shaving cream', categoryId: toiletries.id, templateId: null, essential: false },
      { name: 'Hairbrush or comb', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Sunscreen', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Lip balm', categoryId: toiletries.id, templateId: null, essential: false },
      { name: 'Hand sanitizer', categoryId: toiletries.id, templateId: null, essential: true },
      { name: 'Towel', categoryId: toiletries.id, templateId: null, essential: true },
      
      // Electronics essentials
      { name: 'Phone charger', categoryId: electronics.id, templateId: null, essential: true },
      { name: 'Power adapter (if international)', categoryId: electronics.id, templateId: null, essential: true },
      { name: 'Headphones', categoryId: electronics.id, templateId: null, essential: false },
      { name: 'Portable charger', categoryId: electronics.id, templateId: null, essential: true },
      
      // Documents essentials
      { name: 'Passport or ID', categoryId: documents.id, templateId: null, essential: true },
      { name: 'Travel tickets/boarding passes', categoryId: documents.id, templateId: null, essential: true },
      { name: 'Hotel reservations', categoryId: documents.id, templateId: null, essential: true },
      { name: 'Travel insurance documents', categoryId: documents.id, templateId: null, essential: true },
      { name: 'Emergency contact information', categoryId: documents.id, templateId: null, essential: true },
      { name: 'Credit cards & cash', categoryId: documents.id, templateId: null, essential: true },
      
      // Medications essentials
      { name: 'Prescription medications', categoryId: medications.id, templateId: null, essential: true },
      { name: 'Pain relievers', categoryId: medications.id, templateId: null, essential: true },
      { name: 'Motion sickness medicine', categoryId: medications.id, templateId: null, essential: false },
      { name: 'Allergy medication', categoryId: medications.id, templateId: null, essential: false },
      { name: 'First aid kit', categoryId: medications.id, templateId: null, essential: true },
      { name: 'Band-aids', categoryId: medications.id, templateId: null, essential: true },
      
      // Accessories essentials
      { name: 'Reusable water bottle', categoryId: accessories.id, templateId: null, essential: true },
      { name: 'Sunglasses', categoryId: accessories.id, templateId: null, essential: true },
      { name: 'Day bag or backpack', categoryId: accessories.id, templateId: null, essential: true },
      { name: 'Umbrella', categoryId: accessories.id, templateId: null, essential: false },
      { name: 'Travel pillow', categoryId: accessories.id, templateId: null, essential: false },
      { name: 'Eye mask & earplugs', categoryId: accessories.id, templateId: null, essential: false },
    ],
  });

  // Beach template items
  await prisma.item.createMany({
    data: [
      { name: 'Swimsuit', categoryId: clothing.id, templateId: beach.id, essential: true, quantity: 2 },
      { name: 'T-shirts', categoryId: clothing.id, templateId: beach.id, essential: true, quantity: 4 },
      { name: 'Shorts', categoryId: clothing.id, templateId: beach.id, essential: true, quantity: 3 },
      { name: 'Flip-flops', categoryId: clothing.id, templateId: beach.id, essential: true },
      { name: 'Beach cover-up', categoryId: clothing.id, templateId: beach.id, essential: false },
      { name: 'Sun hat', categoryId: accessories.id, templateId: beach.id, essential: true },
      { name: 'Sunscreen SPF 50+', categoryId: toiletries.id, templateId: beach.id, essential: true },
      { name: 'After-sun lotion', categoryId: toiletries.id, templateId: beach.id, essential: false },
      { name: 'Beach towel', categoryId: accessories.id, templateId: beach.id, essential: true },
      { name: 'Snorkel gear', categoryId: accessories.id, templateId: beach.id, essential: false },
      { name: 'Waterproof phone case', categoryId: electronics.id, templateId: beach.id, essential: false },
    ],
  });

  // City Break template items
  await prisma.item.createMany({
    data: [
      { name: 'Casual shirts', categoryId: clothing.id, templateId: city.id, essential: true, quantity: 3 },
      { name: 'Pants or jeans', categoryId: clothing.id, templateId: city.id, essential: true, quantity: 2 },
      { name: 'Walking shoes', categoryId: clothing.id, templateId: city.id, essential: true },
      { name: 'Light jacket', categoryId: clothing.id, templateId: city.id, essential: true },
      { name: 'Nice outfit for dining', categoryId: clothing.id, templateId: city.id, essential: false },
      { name: 'Camera', categoryId: electronics.id, templateId: city.id, essential: false },
      { name: 'City map or guidebook', categoryId: documents.id, templateId: city.id, essential: false },
      { name: 'Crossbody bag', categoryId: accessories.id, templateId: city.id, essential: true },
    ],
  });

  // Business Trip template items
  await prisma.item.createMany({
    data: [
      { name: 'Business suit', categoryId: clothing.id, templateId: business.id, essential: true, quantity: 2 },
      { name: 'Dress shirts', categoryId: clothing.id, templateId: business.id, essential: true, quantity: 3 },
      { name: 'Ties', categoryId: clothing.id, templateId: business.id, essential: true, quantity: 2 },
      { name: 'Dress shoes', categoryId: clothing.id, templateId: business.id, essential: true },
      { name: 'Belt', categoryId: clothing.id, templateId: business.id, essential: true },
      { name: 'Laptop', categoryId: electronics.id, templateId: business.id, essential: true },
      { name: 'Laptop charger', categoryId: electronics.id, templateId: business.id, essential: true },
      { name: 'Presentation materials', categoryId: documents.id, templateId: business.id, essential: false },
      { name: 'Business cards', categoryId: documents.id, templateId: business.id, essential: true },
      { name: 'Notebook & pen', categoryId: accessories.id, templateId: business.id, essential: true },
      { name: 'Professional briefcase', categoryId: accessories.id, templateId: business.id, essential: true },
    ],
  });

  // Create pre-flight tasks
  await prisma.preFlightTask.createMany({
    data: [
      { name: 'Check passport validity', description: 'Ensure passport is valid for at least 6 months', triggerCondition: 'international', sortOrder: 1 },
      { name: 'Apply for visa if needed', description: 'Check visa requirements for your destination', triggerCondition: 'international', sortOrder: 2 },
      { name: 'Get travel insurance', description: 'Purchase comprehensive travel insurance', triggerCondition: 'international', sortOrder: 3 },
      { name: 'Notify bank of travel dates', description: 'Inform your bank to avoid card blocks', triggerCondition: 'international', sortOrder: 4 },
      { name: 'Check-in online', description: 'Online check-in opens 24 hours before flight', triggerCondition: 'always', sortOrder: 5 },
      { name: 'Download offline maps', description: 'Download Google Maps offline for your destination', triggerCondition: 'always', sortOrder: 6 },
      { name: 'Arrange pet/plant care', description: 'Arrange care for pets and plants while away', triggerCondition: 'long_trip', sortOrder: 7 },
      { name: 'Set out-of-office reply', description: 'Set up email auto-reply', triggerCondition: 'long_trip', sortOrder: 8 },
      { name: 'Book airport transfer', description: 'Arrange transport to/from airport', triggerCondition: 'always', sortOrder: 9 },
      { name: 'Check weather forecast', description: 'Review weather for packing decisions', triggerCondition: 'always', sortOrder: 10 },
    ],
  });

  console.log('✅ Seed completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
