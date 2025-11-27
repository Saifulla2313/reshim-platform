/**
 * Repository для работы с откликами
 */

import { pool } from '../config/database';
import { Offer } from '../types/offers/offer.type';

export class OfferRepository {
  /**
   * Создать отклик
   */
  static async create(data: {
    task_id: string;
    tasker_id: string;
    price: number;
    description: string;
    estimated_time?: string;
  }): Promise<Offer> {
    const query = `
      INSERT INTO offers (task_id, tasker_id, price, description, estimated_time)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const values = [
      data.task_id,
      data.tasker_id,
      data.price,
      data.description,
      data.estimated_time || null,
    ];
    
    const result = await pool.query<Offer>(query, values);
    return result.rows[0];
  }

  /**
   * Найти отклик по ID
   */
  static async findById(id: string): Promise<Offer | null> {
    const query = 'SELECT * FROM offers WHERE id = $1';
    const result = await pool.query<Offer>(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Найти отклик по ID с данными исполнителя
   */
  static async findByIdWithTasker(id: string): Promise<any | null> {
    const query = `
      SELECT 
        o.*,
        u.name as tasker_name,
        u.avatar_url as tasker_avatar,
        u.rating as tasker_rating,
        u.reviews_count as tasker_reviews_count,
        u.completed_tasks as tasker_completed_tasks
      FROM offers o
      JOIN users u ON o.tasker_id = u.id
      WHERE o.id = $1
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Получить все отклики на задачу
   */
  static async findByTaskId(taskId: string): Promise<any[]> {
    const query = `
      SELECT 
        o.*,
        u.name as tasker_name,
        u.avatar_url as tasker_avatar,
        u.rating as tasker_rating,
        u.reviews_count as tasker_reviews_count,
        u.completed_tasks as tasker_completed_tasks
      FROM offers o
      JOIN users u ON o.tasker_id = u.id
      WHERE o.task_id = $1
      ORDER BY o.created_at DESC
    `;
    
    const result = await pool.query(query, [taskId]);
    return result.rows;
  }

  /**
   * Получить отклики пользователя
   */
  static async findByTaskerId(
    taskerId: string,
    filters?: {
      status?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{ offers: any[]; total: number }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const offset = (page - 1) * limit;

    let whereConditions = ['o.tasker_id = $1'];
    let queryParams: any[] = [taskerId];
    let paramIndex = 2;

    if (filters?.status) {
      whereConditions.push(`o.status = $${paramIndex}`);
      queryParams.push(filters.status);
      paramIndex++;
    }

    const whereClause = whereConditions.join(' AND ');

    const query = `
      SELECT 
        o.*,
        t.id as task_id,
        t.title as task_title,
        t.status as task_status,
        t.poster_id as task_author_id,
        u.name as task_author_name
      FROM offers o
      JOIN tasks t ON o.task_id = t.id
      JOIN users u ON t.poster_id = u.id
      WHERE ${whereClause}
      ORDER BY o.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const countQuery = `
      SELECT COUNT(*) as total
      FROM offers o
      WHERE ${whereClause}
    `;

    const [offersResult, countResult] = await Promise.all([
      pool.query(query, [...queryParams, limit, offset]),
      pool.query(countQuery, queryParams),
    ]);

    return {
      offers: offersResult.rows,
      total: parseInt(countResult.rows[0].total),
    };
  }

  /**
   * Проверить существует ли отклик от данного исполнителя на задачу
   */
  static async existsByTaskAndTasker(
    taskId: string,
    taskerId: string
  ): Promise<boolean> {
    const query = `
      SELECT EXISTS(
        SELECT 1 FROM offers 
        WHERE task_id = $1 AND tasker_id = $2
      ) as exists
    `;
    
    const result = await pool.query(query, [taskId, taskerId]);
    return result.rows[0].exists;
  }

  /**
   * Найти отклик по задаче и исполнителю
   */
  static async findByTaskAndTasker(
    taskId: string,
    taskerId: string
  ): Promise<Offer | null> {
    const query = `
      SELECT * FROM offers 
      WHERE task_id = $1 AND tasker_id = $2
    `;
    
    const result = await pool.query<Offer>(query, [taskId, taskerId]);
    return result.rows[0] || null;
  }

  /**
   * Обновить статус отклика
   */
  static async updateStatus(
    id: string,
    status: 'accepted' | 'rejected' | 'withdrawn',
    additionalData?: {
      rejection_reason?: string;
    }
  ): Promise<Offer> {
    const timestampField = 
      status === 'accepted' ? 'accepted_at' :
      status === 'rejected' ? 'rejected_at' :
      'withdrawn_at';

    let query: string;
    let values: any[];

    if (status === 'rejected' && additionalData?.rejection_reason) {
      query = `
        UPDATE offers
        SET 
          status = $1,
          ${timestampField} = NOW(),
          rejection_reason = $3,
          updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      values = [status, id, additionalData.rejection_reason];
    } else {
      query = `
        UPDATE offers
        SET 
          status = $1,
          ${timestampField} = NOW(),
          updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      values = [status, id];
    }

    const result = await pool.query<Offer>(query, values);
    return result.rows[0];
  }

  /**
   * Отклонить все остальные отклики на задачу
   */
  static async rejectOtherOffers(
    taskId: string,
    exceptOfferId: string,
    reason: string = 'Выбран другой исполнитель'
  ): Promise<void> {
    const query = `
      UPDATE offers
      SET 
        status = 'rejected',
        rejected_at = NOW(),
        rejection_reason = $3,
        updated_at = NOW()
      WHERE task_id = $1 
        AND id != $2 
        AND status = 'pending'
    `;

    await pool.query(query, [taskId, exceptOfferId, reason]);
  }

  /**
   * Обновить статус отклика (для использования в транзакции)
   */
  static async updateStatusWithClient(
    client: any,
    id: string,
    status: 'accepted' | 'rejected' | 'withdrawn'
  ): Promise<void> {
    const timestampField = 
      status === 'accepted' ? 'accepted_at' :
      status === 'rejected' ? 'rejected_at' :
      'withdrawn_at';

    const query = `
      UPDATE offers
      SET 
        status = $1,
        ${timestampField} = NOW(),
        updated_at = NOW()
      WHERE id = $2
    `;

    await client.query(query, [status, id]);
  }

  /**
   * Отклонить остальные отклики (для использования в транзакции)
   */
  static async rejectOtherOffersWithClient(
    client: any,
    taskId: string,
    exceptOfferId: string,
    reason: string = 'Выбран другой исполнитель'
  ): Promise<void> {
    const query = `
      UPDATE offers
      SET 
        status = 'rejected',
        rejected_at = NOW(),
        rejection_reason = $3,
        updated_at = NOW()
      WHERE task_id = $1 
        AND id != $2 
        AND status = 'pending'
    `;

    await client.query(query, [taskId, exceptOfferId, reason]);
  }

  /**
   * Получить отклики на задачи пользователя (для заказчика)
   */
  static async findOffersForPosterTasks(
    posterId: string,
    filters?: {
      status?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{ offers: any[]; total: number }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const offset = (page - 1) * limit;

    let whereConditions = ['t.poster_id = $1'];
    let queryParams: any[] = [posterId];
    let paramIndex = 2;

    if (filters?.status) {
      whereConditions.push(`o.status = $${paramIndex}`);
      queryParams.push(filters.status);
      paramIndex++;
    }

    const whereClause = whereConditions.join(' AND ');

    const query = `
      SELECT 
        o.id,
        o.task_id,
        o.tasker_id,
        o.price as proposed_price,
        o.description as message,
        o.estimated_time,
        o.status,
        o.created_at,
        o.accepted_at,
        o.rejected_at,
        o.rejection_reason,
        t.title as task_title,
        t.status as task_status,
        t.budget_type,
        t.budget_min,
        t.budget_max,
        c.name as task_category,
        t.location as task_location,
        t.deadline as task_deadline,
        u.id as tasker_id,
        u.name as tasker_name,
        u.avatar_url as tasker_avatar,
        u.rating as tasker_rating,
        u.reviews_count as tasker_reviews_count,
        u.completed_tasks as tasker_completed_tasks
      FROM offers o
      JOIN tasks t ON o.task_id = t.id
      JOIN users u ON o.tasker_id = u.id
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE ${whereClause}
      ORDER BY o.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const countQuery = `
      SELECT COUNT(*) as total
      FROM offers o
      JOIN tasks t ON o.task_id = t.id
      WHERE ${whereClause}
    `;

    const [offersResult, countResult] = await Promise.all([
      pool.query(query, [...queryParams, limit, offset]),
      pool.query(countQuery, queryParams),
    ]);

    return {
      offers: offersResult.rows,
      total: parseInt(countResult.rows[0].total),
    };
  }
}
