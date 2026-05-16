import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding SKT KAPDEWALA database...');

  // ─── Stores ─────────────────────────────────────────────
  const stores = await Promise.all([
    prisma.store.upsert({
      where: { slug: 'skt-bhinder' },
      update: {},
      create: {
        name: 'SKT Bhinder',
        slug: 'skt-bhinder',
        description: 'Our flagship store in Bhinder, Rajasthan',
        address: 'Main Bazaar, Near Post Office',
        city: 'Bhinder',
        state: 'Rajasthan',
        pincode: '313603',
        phone: '+919876543210',
        email: 'bhinder@sktkapdewala.com',
        openingHours: { mon_sun: '10:00 AM - 8:00 PM' },
        isActive: true,
      },
    }),
    prisma.store.upsert({
      where: { slug: 'skt-udaipur' },
      update: {},
      create: {
        name: 'SKT Udaipur',
        slug: 'skt-udaipur',
        description: 'Our Udaipur showroom in Hiran Magri',
        address: 'Shop No. 12, Hiran Magri Sector 11',
        city: 'Udaipur',
        state: 'Rajasthan',
        pincode: '313001',
        phone: '+919876543211',
        email: 'udaipur@sktkapdewala.com',
        openingHours: { mon_sun: '10:00 AM - 9:00 PM' },
        isActive: true,
      },
    }),
    prisma.store.upsert({
      where: { slug: 'skt-commerce' },
      update: {},
      create: {
        name: 'SKT Commerce',
        slug: 'skt-commerce',
        description: 'Online exclusive store — Ships across India',
        address: 'Online',
        city: 'Online',
        state: 'India',
        pincode: '000000',
        phone: '+919876543212',
        email: 'online@sktkapdewala.com',
        openingHours: { mon_sun: '24/7 Online' },
        isActive: true,
        isOnline: true,
      },
    }),
  ]);
  console.log('✓ Stores seeded:', stores.length);

  // ─── Categories (16 Men's Fashion) ──────────────────────
  const MEN_CATEGORIES = [
    { name: 'Kurtas', slug: 'kurtas' },
    { name: 'Sherwanis', slug: 'sherwanis' },
    { name: 'Shirts', slug: 'shirts' },
    { name: 'T-Shirts', slug: 't-shirts' },
    { name: 'Jeans', slug: 'jeans' },
    { name: 'Pants', slug: 'pants' },
    { name: 'Trousers', slug: 'trousers' },
    { name: 'Blazers', slug: 'blazers' },
    { name: 'Hoodies', slug: 'hoodies' },
    { name: 'Jackets', slug: 'jackets' },
    { name: 'Suits & Sets', slug: 'suits-sets' },
    { name: 'Ethnic Wear', slug: 'ethnic-wear' },
    { name: 'Casual Wear', slug: 'casual-wear' },
    { name: 'Formal Wear', slug: 'formal-wear' },
    { name: 'Footwear', slug: 'footwear' },
    { name: 'Accessories', slug: 'accessories' },
  ];

  const categories = await Promise.all(
    MEN_CATEGORIES.map((cat, idx) =>
      prisma.category.upsert({
        where: { slug: cat.slug },
        update: {},
        create: {
          name: cat.name,
          slug: cat.slug,
          description: `Premium collection of ${cat.name.toLowerCase()} for men`,
          sortOrder: idx + 1,
          isActive: true,
          seoTitle: `Buy ${cat.name} Online — SKT KAPDEWALA`,
          seoDesc: `Explore our premium ${cat.name.toLowerCase()} collection at SKT KAPDEWALA`,
        },
      })
    )
  );
  console.log('✓ Categories seeded:', categories.length);

  // ─── Sample Products ────────────────────────────────────
  const productConfigs = [
    {
      name: 'Royal Embroidered Sherwani Set',
      slug: 'royal-embroidered-sherwani-set',
      categoryId: 1,
      price: 12000,
      comparePrice: 15000,
      description: 'A magnificent sherwani set adorned with hand-embroidered floral motifs. Perfect for weddings and grand celebrations.',
      colors: [
        { name: 'Ivory', hex: '#FFFFF0' },
        { name: 'Charcoal', hex: '#36454F' },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      name: 'Premium Silk Kurta',
      slug: 'premium-silk-kurta',
      categoryId: 0,
      price: 3500,
      comparePrice: 5000,
      description: 'Handcrafted silk kurta with traditional embroidery. Breathable and comfortable for all-day wear.',
      colors: [
        { name: 'Maroon', hex: '#800000' },
        { name: 'Navy', hex: '#001F3F' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    },
    {
      name: 'Casual Oxford Shirt',
      slug: 'casual-oxford-shirt',
      categoryId: 2,
      price: 1299,
      comparePrice: 1899,
      description: 'Classic Oxford cotton shirt perfect for casual and semi-formal occasions.',
      colors: [
        { name: 'White', hex: '#FFFFFF' },
        { name: 'Light Blue', hex: '#ADD8E6' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    },
    {
      name: 'Classic Cotton T-Shirt',
      slug: 'classic-cotton-tshirt',
      categoryId: 3,
      price: 599,
      comparePrice: 899,
      description: '100% organic cotton t-shirt, soft and breathable for everyday comfort.',
      colors: [
        { name: 'Black', hex: '#000000' },
        { name: 'White', hex: '#FFFFFF' },
        { name: 'Navy', hex: '#001F3F' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    },
    {
      name: 'Slim Fit Blue Jeans',
      slug: 'slim-fit-blue-jeans',
      categoryId: 4,
      price: 1899,
      comparePrice: 2799,
      description: 'Premium denim jeans with perfect stretch and fade. Versatile for any casual look.',
      colors: [
        { name: 'Dark Blue', hex: '#001F3F' },
        { name: 'Light Blue', hex: '#4DA3FF' },
      ],
      sizes: ['28', '30', '32', '34', '36', '38'],
    },
    {
      name: 'Formal Trousers',
      slug: 'formal-trousers',
      categoryId: 6,
      price: 2199,
      comparePrice: 3299,
      description: 'Premium formal trousers in wool blend. Perfect for office and formal events.',
      colors: [
        { name: 'Black', hex: '#000000' },
        { name: 'Charcoal', hex: '#36454F' },
        { name: 'Grey', hex: '#808080' },
      ],
      sizes: ['28', '30', '32', '34', '36', '38'],
    },
    {
      name: 'Modern Casual Blazer',
      slug: 'modern-casual-blazer',
      categoryId: 7,
      price: 4500,
      comparePrice: 6500,
      description: 'Contemporary blazer perfect for business casual and formal events.',
      colors: [
        { name: 'Navy', hex: '#001F3F' },
        { name: 'Charcoal', hex: '#36454F' },
      ],
      sizes: ['36', '38', '40', '42', '44', '46'],
    },
    {
      name: 'Comfortable Hoodie',
      slug: 'comfortable-hoodie',
      categoryId: 8,
      price: 1499,
      comparePrice: 2099,
      description: 'Soft cotton blend hoodie for cozy comfort. Perfect for layering.',
      colors: [
        { name: 'Grey', hex: '#808080' },
        { name: 'Black', hex: '#000000' },
        { name: 'Navy', hex: '#001F3F' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    },
    {
      name: 'Premium Denim Jacket',
      slug: 'premium-denim-jacket',
      categoryId: 9,
      price: 3299,
      comparePrice: 4799,
      description: 'Classic denim jacket with versatile styling for any wardrobe.',
      colors: [
        { name: 'Indigo', hex: '#4B0082' },
        { name: 'Black', hex: '#000000' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    },
    {
      name: 'Bandhani Print Kurta Set',
      slug: 'bandhani-print-kurta-set',
      categoryId: 0,
      price: 1800,
      comparePrice: 2400,
      description: 'Traditional Bandhani tie-dye print on breathable cotton. Comes with matching palazzo pants.',
      colors: [
        { name: 'Indigo', hex: '#4B0082' },
        { name: 'Saffron', hex: '#FF6700' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
    },
  ];
  const products = await Promise.all(
    productConfigs.map(config =>
      prisma.product.upsert({
        where: { slug: config.slug },
        update: {},
        create: {
          name: config.name,
          slug: config.slug,
          description: config.description,
          shortDesc: config.description.substring(0, 100),
          sku: `SKT-${config.slug.substring(0, 4).toUpperCase()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
          categoryId: categories[config.categoryId].id,
          status: 'active',
          isFeatured: Math.random() > 0.6,
          isNew: Math.random() > 0.7,
          tags: [config.name.toLowerCase()],
          material: 'Premium Cotton & Silk Blend',
          careInstructions: 'Machine wash cold, gentle cycle. Do not bleach.',
          variants: {
            create: config.colors.flatMap(color =>
              config.sizes.map(size => ({
                size,
                color: color.name,
                colorHex: color.hex,
                sku: `SKT-${config.slug.substring(0, 4)}-${size}-${color.name.substring(0, 3)}`.toUpperCase(),
                price: config.price,
                comparePrice: config.comparePrice,
                costPrice: config.price * 0.5,
              }))
            ),
          },
          media: {
            create: [
              {
                url: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800&q=80',
                altText: config.name,
              },
            ],
          },
        },
        include: { variants: true },
      })
    )
  );
  console.log('✓ Products seeded:', products.length);

  // ─── Inventory ───────────────────────────────────────────
  const onlineStore = stores[2];

  let inventoryCount = 0;
  for (const product of products) {
    for (const variant of product.variants) {
      await prisma.inventory.upsert({
        where: {
          variantId_storeId: { variantId: variant.id, storeId: onlineStore.id },
        },
        update: {},
        create: {
          variantId: variant.id,
          storeId: onlineStore.id,
          quantity: Math.floor(Math.random() * 40) + 10,
          reservedQty: 0,
          lowStockThreshold: 5,
        },
      });
      inventoryCount++;
    }
  }
  console.log('✓ Inventory seeded:', inventoryCount, 'variant/store combinations');

  // ─── Banners ─────────────────────────────────────────────
  await prisma.banner.createMany({
    skipDuplicates: true,
    data: [
      {
        title: 'Festive Season Sale',
        subtitle: 'Up to 40% off on selected items',
        imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1920&q=90',
        mobileImageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=768&q=85',
        linkUrl: '/products?sale=true',
        ctaText: 'Shop Now',
        position: 'hero',
        sortOrder: 0,
        isActive: true,
      },
      {
        title: 'New Collection',
        subtitle: 'Discover our latest premium menswear designs',
        imageUrl: 'https://images.unsplash.com/photo-1583391733956-6c78276477e1?w=1920&q=90',
        linkUrl: '/products?sort=createdAt',
        ctaText: 'Explore',
        position: 'hero',
        sortOrder: 1,
        isActive: true,
      },
    ],
  });
  console.log('✓ Banners seeded');

  // ─── Coupons ─────────────────────────────────────────────
  await prisma.coupon.createMany({
    skipDuplicates: true,
    data: [
      {
        code: 'WELCOME10',
        name: 'Welcome Discount',
        description: '10% off on your first order',
        type: 'percentage',
        value: 10,
        minPurchase: 999,
        maxDiscount: 500,
        usageLimit: 1000,
        perUserLimit: 1,
        isActive: true,
      },
      {
        code: 'FLAT200',
        name: 'Flat ₹200 Off',
        description: '₹200 off on orders above ₹1499',
        type: 'fixed',
        value: 200,
        minPurchase: 1499,
        usageLimit: 500,
        isActive: true,
      },
      {
        code: 'FREESHIP',
        name: 'Free Shipping',
        description: 'Free shipping on any order',
        type: 'free_shipping',
        value: 0,
        minPurchase: 0,
        isActive: true,
      },
    ],
  });
  console.log('✓ Coupons seeded');

  console.log('\n🎉 Database seeded successfully!');
  console.log(`   ✓ ${categories.length} categories`);
  console.log(`   ✓ ${products.length} products`);
  console.log(`   ✓ ${inventoryCount} inventory records`);
  console.log('   Admin: Create superadmin user via Firebase, then update role in DB');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
