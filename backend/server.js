import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB } from './db.js';
import { User, Product, Order } from './models.js';

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'aura-couture-secret-key-12345';

// Enable CORS for frontend Vite dev server
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

app.use(express.json());

// Initialize Database Connection
connectDB();

// --- Authentication Middleware ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return next(); // Proceed without user context (e.g. guest checkout)
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Session expired or invalid token. Please log in again.' });
    }
    req.user = decoded; // Attach user info to request (id, email)
    next();
  });
};

// --- API ENDPOINTS ---

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// --- AUTHENTICATION ROUTES ---

// POST Register (Sign Up)
app.post('/api/auth/register', async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ error: 'Please fill in all registration fields.' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword
    });

    await user.save();

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// POST Login (Sign In)
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password credentials.' });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// GET Get Current User Profile
app.get('/api/auth/me', async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authorization token required.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User profile not found.' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired authorization token.' });
  }
});

// --- CATALOG PRODUCTS ROUTES ---

// GET all products from MongoDB
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ id: 1 });
    res.json(products);
  } catch (error) {
    console.error('Failed to query products database:', error);
    res.status(500).json({ error: 'Failed to retrieve products from database.' });
  }
});

// GET a single product by custom id from MongoDB
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ id: parseInt(req.params.id) });
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json(product);
  } catch (error) {
    console.error('Failed to query product from database:', error);
    res.status(500).json({ error: 'Database error retrieving product.' });
  }
});

// POST checkout order processing
app.post('/api/checkout', authenticateToken, async (req, res) => {
  const { shippingDetails, cart } = req.body;
  
  // Basic Validations
  if (!shippingDetails || !cart || cart.length === 0) {
    return res.status(400).json({ error: 'Missing shipping details or empty shopping bag.' });
  }

  const { firstName, lastName, address, city, zip } = shippingDetails;
  if (!firstName || !lastName || !address || !city || !zip) {
    return res.status(400).json({ error: 'Please provide all shipping fields.' });
  }

  // Generate confirmation ID
  const orderNumber = `AC-${Math.floor(10000 + Math.random() * 90000)}`;

  try {
    const order = new Order({
      orderNumber,
      user: req.user ? req.user.id : null,
      shippingDetails,
      cart
    });

    await order.save();

    console.log(`\n=============================================`);
    console.log(`[ORDER RECEIVED & RECORDED] Reference: ${orderNumber}`);
    if (req.user) {
      console.log(`Associated User ID: ${req.user.id}`);
    } else {
      console.log(`Associated User: Guest Account`);
    }
    console.log(`Recipient: ${firstName} ${lastName}`);
    console.log(`Shipping Address: ${address}, ${city} ${zip}`);
    console.log(`Items count: ${cart.length}`);
    console.log(`=============================================\n`);

    // Simulate payment processing latency and respond
    setTimeout(() => {
      res.json({
        success: true,
        orderNumber: orderNumber,
        message: 'Order processed and saved successfully.'
      });
    }, 600);
  } catch (error) {
    console.error('Error saving order checkout:', error);
    res.status(500).json({ error: 'An error occurred while saving your checkout order.' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Aura Couture server running on http://localhost:${PORT}`);
  console.log(`- Products list API: http://localhost:${PORT}/api/products`);
  console.log(`- Health Check API:  http://localhost:${PORT}/api/health`);
});
