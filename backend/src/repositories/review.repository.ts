/**
 * Repository для работы с таблицей reviews
 */

import { pool } from '../config/database';

export interface Review {
  id: string;
  task_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment?: string;
  created_at: Date;
}

export interface ReviewWithDetails extends Review {
  task_title?: string;
  reviewer_name: string;
  reviewer_avatar?: string;
  reviewee_name: string;
  reviewee_avatar?: string;
}

export class ReviewRepository {
  /**
   * Создать отзыв
   */
  static async create(data: {
    task_id: string;
    reviewer_id: string;
    reviewee_id: string;
    rating: number;
    comment?: string;
  }): Promise<Review> {
    const query = `
      INSERT INTO reviews (task_id, reviewer_id, reviewee_id, rating, comment)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const result = await pool.query<Review>(query, [
      data.task_id,
      data.reviewer_id,
      data.reviewee_id,
      data.rating,
      data.comment || null,
    ]);
    
    return result.rows[0];
  }

  /**
   * Получить отзыв по ID
   */
  static async findById(id: string): Promise<ReviewWithDetails | null> {
    const query = `
      SELECT 
        r.*,
        t.title as task_title,
        u1.name as reviewer_name,
        u1.avatar_url as reviewer_avatar,
        u2.name as reviewee_name,
        u2.avatar_url as reviewee_avatar
      FROM reviews r
      LEFT JOIN tasks t ON r.task_id = t.id
      LEFT JOIN users u1 ON r.reviewer_id = u1.id
      LEFT JOIN users u2 ON r.reviewee_id = u2.id
      WHERE r.id = $1
    `;
    
    const result = await pool.query<ReviewWithDetails>(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Получить отзывы пользователя
   */
  static async findByUserId(userId: string, options?: {
    page?: number;
    limit?: number;
  }): Promise<{ reviews: ReviewWithDetails[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const offset = (page - 1) * limit;

    // Получаем общее количество
    const countQuery = `
      SELECT COUNT(*) as count
      FROM reviews r
      WHERE r.reviewee_id = $1
    `;
    const countResult = await pool.query(countQuery, [userId]);
    const total = parseInt(countResult.rows[0].count);

    // Получаем отзывы
    const query = `
      SELECT 
        r.*,
        t.title as task_title,
        u1.name as reviewer_name,
        u1.avatar_url as reviewer_avatar,
        u2.name as reviewee_name,
        u2.avatar_url as reviewee_avatar
      FROM reviews r
      LEFT JOIN tasks t ON r.task_id = t.id
      LEFT JOIN users u1 ON r.reviewer_id = u1.id
      LEFT JOIN users u2 ON r.reviewee_id = u2.id
      WHERE r.reviewee_id = $1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const result = await pool.query<ReviewWithDetails>(query, [userId, limit, offset]);
    
    return {
      reviews: result.rows,
      total,
    };
  }

  /**
   * Получить распределение рейтингов пользователя
   */
  static async getRatingDistribution(userId: string): Promise<{
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  }> {
    const query = `
      SELECT 
        rating,
        COUNT(*) as count
      FROM reviews
      WHERE reviewee_id = $1
      GROUP BY rating
    `;
    
    const result = await pool.query(query, [userId]);
    
    const distribution = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };
    
    result.rows.forEach((row: any) => {
      distribution[row.rating as keyof typeof distribution] = parseInt(row.count);
    });
    
    return distribution;
  }

  /**
   * Проверить, оставлял ли пользователь отзыв для задачи
   */
  static async hasUserReviewedTask(userId: string, taskId: string): Promise<boolean> {
    const query = `
      SELECT EXISTS(
        SELECT 1 FROM reviews
        WHERE task_id = $1 AND reviewer_id = $2
      ) as exists
    `;
    
    const result = await pool.query(query, [taskId, userId]);
    return result.rows[0].exists;
  }
}
