/**
 * Controller для получения задач текущего пользователя
 */

import { Response, NextFunction } from 'express';
import { successResponse } from '../../utils/response';
import { AuthenticatedRequest } from '../../types/auth/auth.request.dto';
import pool from '../../config/database';

export const myTasksController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const query = `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.budget_type,
        t.budget_min,
        t.budget_max,
        t.hourly_rate,
        t.deadline,
        t.location,
        t.created_at,
        t.updated_at,
        c.id as category_id,
        c.name as category_name,
        (SELECT COUNT(*) FROM offers o WHERE o.task_id = t.id) as offers_count
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.poster_id = $1
      ORDER BY t.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const countQuery = `
      SELECT COUNT(*) FROM tasks WHERE poster_id = $1
    `;

    const [tasksResult, countResult] = await Promise.all([
      pool.query(query, [userId, limit, offset]),
      pool.query(countQuery, [userId])
    ]);

    const total = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(total / limit);

    successResponse(res, 'Мои задачи получены', {
      tasks: tasksResult.rows,
      pagination: {
        total,
        page,
        limit,
        totalPages
      }
    });
  } catch (error) {
    next(error);
  }
};
