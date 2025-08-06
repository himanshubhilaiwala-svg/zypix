import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { Request, Response, NextFunction } from 'express';
import { storage } from './storage';
import { InsertUser } from '@shared/schema';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

// Extended Request type to include user
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'customer' | 'photographer';
  };
}

// Generate JWT token
export function generateToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

// Compare password
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Authentication middleware
export async function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: string };
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role as 'customer' | 'photographer'
    };
    
    // Verify user still exists
    const user = await storage.getUser(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
}

// Role-based access control middleware
export function requireRole(role: 'customer' | 'photographer') {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ 
        success: false, 
        message: `This action requires ${role} privileges` 
      });
    }
    next();
  };
}

// Login function
export async function login(email: string, password: string) {
  const user = await storage.getUserByEmail(email);
  
  if (!user) {
    return { success: false, message: 'Invalid email or password' };
  }
  
  const isValid = await comparePassword(password, user.password);
  
  if (!isValid) {
    return { success: false, message: 'Invalid email or password' };
  }
  
  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role
  });
  
  const { password: _, ...userWithoutPassword } = user;
  
  return { 
    success: true, 
    token, 
    user: userWithoutPassword 
  };
}

// Register function
export async function register(userData: InsertUser) {
  // Check if user already exists
  const existingUser = await storage.getUserByEmail(userData.email);
  
  if (existingUser) {
    return { success: false, message: 'Email already registered' };
  }
  
  // Hash password
  const hashedPassword = await hashPassword(userData.password);
  
  // Create user
  const user = await storage.createUser({
    ...userData,
    password: hashedPassword
  });
  
  // Create profile based on role
  if (user.role === 'customer') {
    await storage.createCustomerProfile({
      userId: user.id,
      preferences: {}
    });
  } else if (user.role === 'photographer') {
    await storage.createPhotographerProfile({
      userId: user.id,
      businessName: `${user.firstName} ${user.lastName} Photography`,
      bio: '',
      specializations: [],
      priceRange: { min: 100, max: 500 },
      rating: "0",
      reviewCount: 0,
      isVerified: false,
      isOnline: true,
      location: { lat: 0, lng: 0 },
      serviceRadius: 50
    });
  }
  
  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role
  });
  
  const { password: _, ...userWithoutPassword } = user;
  
  return { 
    success: true, 
    token, 
    user: userWithoutPassword 
  };
}