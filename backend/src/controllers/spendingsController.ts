import { Request, Response } from 'express';
import pool from '../config/database-sqlite';
import { SpendingCreate, SpendingUpdate, ApiResponse } from '../types';

export const createSpending = async (req: Request, res: Response): Promise<void> => {
  const { heading, amount, date }: SpendingCreate = req.body;
  const userId = req.user?.userId;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (!heading || !amount) {
    res.status(400).json({ error: 'Heading and amount are required' });
    return;
  }

  try {
    const spendingDate = date ? new Date(date) : new Date();
    console.log('Creating spending with date:', spendingDate, 'formatted:', spendingDate.toISOString());

    const insertResult = await pool.query(
      'INSERT INTO spendings (user_id, heading, amount, date) VALUES (?, ?, ?, ?)',
      [userId, heading, amount, spendingDate.toISOString().split('T')[0]]
    );

    console.log('Insert result:', insertResult);

    // Get the inserted spending (SQLite doesn't support RETURNING)
    const spendingId = insertResult.rows[0]?.id;
    console.log('Inserted spending ID:', spendingId);

    const result = await pool.query(
      'SELECT * FROM spendings WHERE id = ?',
      [spendingId]
    );
    console.log('Retrieved spending:', result.rows[0]);

    const response: ApiResponse = {
      success: true,
      data: result.rows[0],
      message: 'Spending created successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Create spending error:', error);
    res.status(500).json({ error: 'Failed to create spending' });
  }
};

export const getSpendingsByDate = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const { date } = req.query;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let query: string;
    let params: any[];

    if (date) {
      // Get spendings for specific date (use DATE() to compare only date part)
      query = 'SELECT * FROM spendings WHERE user_id = ? AND DATE(date) = DATE(?) ORDER BY created_at DESC';
      params = [userId, date];
      console.log('Fetching spendings for date:', date, 'userId:', userId);
    } else {
      // Get all spendings for user
      query = 'SELECT * FROM spendings WHERE user_id = ? ORDER BY date DESC, created_at DESC';
      params = [userId];
      console.log('Fetching all spendings for userId:', userId);
    }

    const result = await pool.query(query, params);
    console.log('Query result:', result.rows.length, 'rows found');
    console.log('First row:', result.rows[0]);

    const response: ApiResponse = {
      success: true,
      data: result.rows
    };

    res.json(response);
  } catch (error) {
    console.error('Get spendings error:', error);
    res.status(500).json({ error: 'Failed to retrieve spendings' });
  }
};

export const getSpendingById = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const { id } = req.params;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const result = await pool.query(
      'SELECT * FROM spendings WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Spending not found' });
      return;
    }

    const response: ApiResponse = {
      success: true,
      data: result.rows[0]
    };

    res.json(response);
  } catch (error) {
    console.error('Get spending error:', error);
    res.status(500).json({ error: 'Failed to retrieve spending' });
  }
};

export const updateSpending = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const { id } = req.params;
  const { heading, amount, date }: SpendingUpdate = req.body;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    // Check if spending exists and belongs to user
    const checkResult = await pool.query(
      'SELECT id FROM spendings WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (checkResult.rows.length === 0) {
      res.status(404).json({ error: 'Spending not found' });
      return;
    }

    // Build update query dynamically
    const updates: string[] = [];
    const values: any[] = [];

    if (heading !== undefined) {
      updates.push(`heading = ?`);
      values.push(heading);
    }

    if (amount !== undefined) {
      updates.push(`amount = ?`);
      values.push(amount);
    }

    if (date !== undefined) {
      updates.push(`date = ?`);
      values.push(date);
    }

    if (updates.length === 0) {
      res.status(400).json({ error: 'No fields to update' });
      return;
    }

    values.push(id, userId);

    const query = `
      UPDATE spendings
      SET ${updates.join(', ')}
      WHERE id = ? AND user_id = ?
    `;

    await pool.query(query, values);

    // Fetch the updated spending
    const result = await pool.query(
      'SELECT * FROM spendings WHERE id = ?',
      [id]
    );

    const response: ApiResponse = {
      success: true,
      data: result.rows[0],
      message: 'Spending updated successfully'
    };

    res.json(response);
  } catch (error) {
    console.error('Update spending error:', error);
    res.status(500).json({ error: 'Failed to update spending' });
  }
};

export const deleteSpending = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const { id } = req.params;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    // Check if spending exists
    const checkResult = await pool.query(
      'SELECT id FROM spendings WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (checkResult.rows.length === 0) {
      res.status(404).json({ error: 'Spending not found' });
      return;
    }

    // Delete the spending
    await pool.query(
      'DELETE FROM spendings WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    const response: ApiResponse = {
      success: true,
      message: 'Spending deleted successfully'
    };

    res.json(response);
  } catch (error) {
    console.error('Delete spending error:', error);
    res.status(500).json({ error: 'Failed to delete spending' });
  }
};

export const getSpendingsForExport = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const { startDate, endDate, currentMonth } = req.query;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let startStr: string;
    let endStr: string;

    if (currentMonth === 'true') {
      // Get current month range
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      startStr = start.toISOString().split('T')[0];
      endStr = end.toISOString().split('T')[0];
    } else if (startDate && endDate) {
      startStr = new Date(startDate as string).toISOString().split('T')[0];
      endStr = new Date(endDate as string).toISOString().split('T')[0];
    } else {
      res.status(400).json({ error: 'Either currentMonth or startDate/endDate is required' });
      return;
    }

    console.log('Exporting spendings from', startStr, 'to', endStr, 'for user', userId);

    const result = await pool.query(
      'SELECT id, heading, amount, date FROM spendings WHERE user_id = ? AND DATE(date) >= DATE(?) AND DATE(date) <= DATE(?) ORDER BY date ASC',
      [userId, startStr, endStr]
    );

    // Convert to CSV format
    const csvHeader = 'Date,Heading,Amount (PLN)\n';
    const csvRows = result.rows.map(row => {
      const dateStr = new Date(row.date).toISOString().split('T')[0];
      return `${dateStr},"${row.heading}",${row.amount}`;
    }).join('\n');

    const csv = csvHeader + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=spendings_${startStr}_to_${endStr}.csv`);
    res.send(csv);
  } catch (error) {
    console.error('Export spendings error:', error);
    res.status(500).json({ error: 'Failed to export spendings' });
  }
};
