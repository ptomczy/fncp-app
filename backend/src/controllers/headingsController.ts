import { Request, Response } from 'express';
import pool from '../config/database-sqlite';
import { PredefinedHeadingCreate, ApiResponse } from '../types';

export const getAllHeadings = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const result = await pool.query(
      'SELECT * FROM predefined_headings WHERE user_id = ? ORDER BY display_order ASC, heading ASC',
      [userId]
    );

    const response: ApiResponse = {
      success: true,
      data: result.rows
    };

    res.json(response);
  } catch (error) {
    console.error('Get headings error:', error);
    res.status(500).json({ error: 'Failed to retrieve headings' });
  }
};

export const createHeading = async (req: Request, res: Response): Promise<void> => {
  const { heading, display_order }: PredefinedHeadingCreate = req.body;
  const userId = req.user?.userId;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (!heading) {
    res.status(400).json({ error: 'Heading is required' });
    return;
  }

  try {
    // Check if heading already exists for this user
    const checkResult = await pool.query(
      'SELECT id FROM predefined_headings WHERE user_id = ? AND heading = ?',
      [userId, heading]
    );

    if (checkResult.rows.length > 0) {
      res.status(409).json({ error: 'Heading already exists' });
      return;
    }

    // If display_order not provided, get the max order and add 1
    let order = display_order;
    if (order === undefined) {
      const maxOrderResult = await pool.query(
        'SELECT COALESCE(MAX(display_order), -1) + 1 as next_order FROM predefined_headings WHERE user_id = ?',
        [userId]
      );
      order = maxOrderResult.rows[0].next_order;
    }

    const insertResult = await pool.query(
      'INSERT INTO predefined_headings (user_id, heading, display_order) VALUES (?, ?, ?)',
      [userId, heading, order]
    );

    // Get the inserted heading (SQLite doesn't support RETURNING)
    const headingId = insertResult.rows[0]?.id;
    const result = await pool.query(
      'SELECT * FROM predefined_headings WHERE id = ?',
      [headingId]
    );

    const response: ApiResponse = {
      success: true,
      data: result.rows[0],
      message: 'Heading created successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Create heading error:', error);
    res.status(500).json({ error: 'Failed to create heading' });
  }
};

export const deleteHeading = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const { id } = req.params;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    // Check if heading exists
    const checkResult = await pool.query(
      'SELECT id FROM predefined_headings WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (checkResult.rows.length === 0) {
      res.status(404).json({ error: 'Heading not found' });
      return;
    }

    // Delete the heading
    await pool.query(
      'DELETE FROM predefined_headings WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    const response: ApiResponse = {
      success: true,
      message: 'Heading deleted successfully'
    };

    res.json(response);
  } catch (error) {
    console.error('Delete heading error:', error);
    res.status(500).json({ error: 'Failed to delete heading' });
  }
};

export const updateHeadingOrder = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.userId;
  const { id } = req.params;
  const { display_order } = req.body;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (display_order === undefined) {
    res.status(400).json({ error: 'Display order is required' });
    return;
  }

  try {
    // Check if heading exists
    const checkResult = await pool.query(
      'SELECT id FROM predefined_headings WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (checkResult.rows.length === 0) {
      res.status(404).json({ error: 'Heading not found' });
      return;
    }

    // Update the heading order
    await pool.query(
      'UPDATE predefined_headings SET display_order = ? WHERE id = ? AND user_id = ?',
      [display_order, id, userId]
    );

    // Fetch the updated heading
    const result = await pool.query(
      'SELECT * FROM predefined_headings WHERE id = ?',
      [id]
    );

    const response: ApiResponse = {
      success: true,
      data: result.rows[0],
      message: 'Heading order updated successfully'
    };

    res.json(response);
  } catch (error) {
    console.error('Update heading order error:', error);
    res.status(500).json({ error: 'Failed to update heading order' });
  }
};
