import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { Product } from './models.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aura-couture';

export const connectDB = async () => {
  try {
    console.log(`Attempting to connect to MongoDB at ${MONGODB_URI}...`);
    // Connect with a 2-second timeout so it falls back quickly if local MongoDB is not running
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 2000
    });
    console.log('Successfully connected to external/local MongoDB.');
    await seedProducts();
  } catch (error) {
    console.warn('Could not connect to external/local MongoDB. Starting in-memory persistent database...');
    await startMemoryServer();
  }
};

async function startMemoryServer() {
  try {
    // Dynamic import to avoid loading it if not needed
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    
    const dbPath = path.join(__dirname, 'data', 'db');
    if (!fs.existsSync(dbPath)) {
      fs.mkdirSync(dbPath, { recursive: true });
    }

    const mongoServer = await MongoMemoryServer.create({
      instance: {
        dbPath: dbPath,
        storageEngine: 'wiredTiger',
        dbName: 'aura-couture'
      }
    });

    const uri = mongoServer.getUri();
    console.log(`Started in-memory MongoDB server. URI: ${uri}`);
    console.log(`Storage location: ${dbPath}`);

    await mongoose.connect(uri);
    console.log('Successfully connected to persistent database fallback.');
    await seedProducts();
  } catch (err) {
    console.error('Critical error: Failed to start in-memory MongoDB server:', err);
    process.exit(1);
  }
}

async function seedProducts() {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      console.log('Products database is empty. Seeding products catalog...');
      const productsFilePath = path.join(__dirname, 'data', 'products.json');
      const rawProducts = fs.readFileSync(productsFilePath, 'utf-8');
      const productsList = JSON.parse(rawProducts);
      
      await Product.insertMany(productsList);
      console.log(`Successfully seeded ${productsList.length} products into the database.`);
    } else {
      console.log('Products database already populated. Seeding skipped.');
    }
  } catch (error) {
    console.error('Failed to seed products:', error);
  }
}
