import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database-sqlite';
import { UserRegistration, UserLogin, JwtPayload, ApiResponse } from '../types';

const INITIAL_HEADINGS = [
  'zakupy',
  'benzyna',
  'Agnieszka',
  'czynsz',
  'księgowa',
  'prąd',
  'komórka',
  'parking'
];

export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password }: UserRegistration = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Check if user already exists
    const userCheck = await client.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (userCheck.rows.length > 0) {
      res.status(409).json({ error: 'User already exists' });
      await client.query('ROLLBACK');
      return;
    }

    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create user
    const userResult = await client.query(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)',
      [email, password_hash]
    );

    // Get the created user (SQLite doesn't support RETURNING)
    const userId = userResult.rows[0]?.id;
    const getUserResult = await client.query(
      'SELECT id, email, created_at FROM users WHERE id = ?',
      [userId]
    );

    const user = getUserResult.rows[0];

    // Insert initial predefined headings for the new user
    for (let i = 0; i < INITIAL_HEADINGS.length; i++) {
      await client.query(
        'INSERT INTO predefined_headings (user_id, heading, display_order) VALUES (?, ?, ?)',
        [user.id, INITIAL_HEADINGS[i], i]
      );
    }

    await client.query('COMMIT');

    // Generate JWT token
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ error: 'Server configuration error' });
      return;
    }

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email
    };

    const token = jwt.sign(payload, secret, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    const response: ApiResponse = {
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          created_at: user.created_at
        },
        token
      },
      message: 'User registered successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  } finally {
    client.release();
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password }: UserLogin = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  try {
    // Find user
    const result = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = ?',
      [email]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Generate JWT token
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ error: 'Server configuration error' });
      return;
    }

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email
    };

    const token = jwt.sign(payload, secret, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    const response: ApiResponse = {
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email
        },
        token
      },
      message: 'Login successful'
    };

    res.json(response);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
};
