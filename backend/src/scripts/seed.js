const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

// Load env vars
dotenv.config(); // Resolves from project root

// Connect to DB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const users = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@premium.com',
    password: 'Password123!',
    role: 'admin',
    isEmailVerified: true,
  },
];

const categories = [
  { name: 'Electronics', description: 'Premium tech gadgets' },
  { name: 'Fashion', description: 'Luxury apparel and accessories' },
  { name: 'Home & Living', description: 'Elegant home decor' },
];

const importData = async () => {
  try {
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Coupon.deleteMany();

    await User.create(users);
    const createdCategories = await Category.create(categories);

    const products = [
      {
        name: 'Premium Wireless Headphones',
        description: 'Experience studio-quality sound with these ultra-premium noise-canceling headphones. Features advanced active noise cancellation, 40-hour battery life, and plush memory foam earcups.',
        brand: 'Acoustica',
        category: createdCategories[0]._id,
        price: 29999,
        stock: 50,
        images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', public_id: 'sample1' }],
        featured: true,
      },
      {
        name: 'Luxury Chronograph Watch',
        description: 'A timeless piece of elegance featuring a sapphire crystal face, swiss automatic movement, and a premium handcrafted leather strap. Water resistant up to 100 meters.',
        brand: 'Chronos',
        category: createdCategories[1]._id,
        price: 85000,
        stock: 15,
        images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', public_id: 'sample2' }],
        featured: true,
      },
      {
        name: 'Minimalist Desk Lamp',
        description: 'Brighten your workspace with this sleek, modern LED desk lamp with adjustable color temperature, touch controls, and a built-in wireless charging pad.',
        brand: 'Lumina',
        category: createdCategories[2]._id,
        price: 12500,
        stock: 100,
        images: [{ url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80', public_id: 'sample3' }],
      },
      {
        name: '4K Ultra-Thin Smart TV',
        description: 'Immerse yourself in cinematic brilliance with this ultra-thin 65-inch OLED 4K Smart TV. Features Dolby Vision, HDR10+, and incredibly deep blacks.',
        brand: 'VisionTech',
        category: createdCategories[0]._id,
        price: 145000,
        stock: 20,
        images: [{ url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80', public_id: 'sample4' }],
        featured: true,
      },
      {
        name: 'Italian Leather Briefcase',
        description: 'Handcrafted in Italy from full-grain leather, this executive briefcase combines classic style with modern utility, featuring dedicated padded compartments for laptops and tablets.',
        brand: 'Milano',
        category: createdCategories[1]._id,
        price: 34500,
        stock: 45,
        images: [{ url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', public_id: 'sample5' }],
      },
      {
        name: 'Ergonomic Office Chair',
        description: 'Designed for ultimate comfort during long work hours. Features dynamic lumbar support, highly breathable mesh, and fully adjustable armrests and headrest.',
        brand: 'ErgoFlex',
        category: createdCategories[2]._id,
        price: 45000,
        stock: 35,
        images: [{ url: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=800&q=80', public_id: 'sample6' }],
      },
      {
        name: 'Professional DSLR Camera',
        description: 'Capture the world in stunning detail with this 45-megapixel full-frame DSLR camera. Includes a versatile 24-70mm f/2.8 lens and shoots 8K video.',
        brand: 'Optica',
        category: createdCategories[0]._id,
        price: 215000,
        stock: 12,
        images: [{ url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', public_id: 'sample7' }],
        featured: true,
      },
      {
        name: 'Designer Sunglasses',
        description: 'Protect your eyes with unmatched style. These polarized designer sunglasses offer 100% UV protection and feature a lightweight, durable titanium frame.',
        brand: 'Aura',
        category: createdCategories[1]._id,
        price: 18900,
        stock: 80,
        images: [{ url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80', public_id: 'sample8' }],
      },
      {
        name: 'Smart Home Hub',
        description: 'Control your entire home with a single touch. This elegant smart hub integrates seamlessly with thousands of smart devices, featuring voice control and a beautiful 10-inch display.',
        brand: 'Nexus',
        category: createdCategories[0]._id,
        price: 22000,
        stock: 60,
        images: [{ url: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=800&q=80', public_id: 'sample9' }],
      },
      {
        name: 'Premium Silk Bedding Set',
        description: 'Sleep in pure luxury with this 100% Mulberry silk bedding set. Naturally hypoallergenic, temperature-regulating, and incredibly soft against your skin.',
        brand: 'Serenity',
        category: createdCategories[2]._id,
        price: 28000,
        stock: 25,
        images: [{ url: 'https://images.unsplash.com/photo-1522771731470-53ff8fb0ec8e?auto=format&fit=crop&w=800&q=80', public_id: 'sample10' }],
        featured: true,
      }
    ];

    await Product.create(products);

    await Coupon.create({
      code: 'WELCOME20',
      discountType: 'percentage',
      discountValue: 20,
      expiryDate: new Date('2030-12-31'),
      isActive: true,
    });

    console.log('Data Imported...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Coupon.deleteMany();

    console.log('Data Destroyed...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
