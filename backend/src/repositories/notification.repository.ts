/**
 * Repository для работы с таблицей notifications
 */

import { pool } from '../config/database';

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  related_id?: string;
  is_read: boolean;
  created_at: Date;
}

export class NotificationRepository {
  /**
   * Создать уведомление
   */
  static async create(data: {
    user_id: string;
    type: string;
    title: string;
    message: string;
    related_id?: string;
  }): Promise<Notification> {
    const query = `
      INSERT INTO notifications (user_id, type, title, message, related_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await pool.query<Notification>(query, [
      data.user_id,
      data.type,
      data.title,
      data.message,
      data.related_id || null,
    ]);

    return result.rows[0];
  }

  /**
   * Получить все уведомления пользователя
   */
  static async findByUserId(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      unreadOnly?: boolean;
    } = {}
  ): Promise<{ notifications: Notification[]; total: number }> {
    const { limit = 20, offset = 0, unreadOnly = false } = options;

    const conditions = ['user_id = $1'];
    const params: any[] = [userId];

    if (unreadOnly) {
      conditions.push('is_read = false');
    }

    const whereClause = conditions.join(' AND ');

    const countQuery = `
      SELECT COUNT(*) as total
      FROM notifications
      WHERE ${whereClause}
    `;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].total);

    const query = `
      SELECT *
      FROM notifications
      WHERE ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);
    const result = await pool.query<Notification>(query, params);

    return {
      notifications: result.rows,
      total,
    };
  }

  /**
   * Получить уведомление по ID
   */
  static async findById(id: string): Promise<Notification | null> {
    const query = 'SELECT * FROM notifications WHERE id = $1';
    const result = await pool.query<Notification>(query, [id]);

    return result.rows[0] || null;
  }

  /**
   * Отметить уведомление как прочитанное
   */
  static async markAsRead(id: string): Promise<Notification> {
    const query = `
      UPDATE notifications
      SET is_read = true
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query<Notification>(query, [id]);
    return result.rows[0];
  }

  /**
   * Отметить все уведомления пользователя как прочитанные
   */
  static async markAllAsRead(userId: string): Promise<void> {
    const query = `
      UPDATE notifications
      SET is_read = true
      WHERE user_id = $1 AND is_read = false
    `;

    await pool.query(query, [userId]);
  }

  /**
   * Получить количество непрочитанных уведомлений
   */
  static async getUnreadCount(userId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM notifications
      WHERE user_id = $1 AND is_read = false
    `;

    const result = await pool.query(query, [userId]);
    return parseInt(result.rows[0].count);
  }

  /**
   * Удалить старые уведомления (старше 30 дней)
   */
  static async deleteOld(userId: string, daysOld: number = 30): Promise<void> {
    const query = `
      DELETE FROM notifications
      WHERE user_id = $1 
        AND created_at < NOW() - INTERVAL '${daysOld} days'
    `;

    await pool.query(query, [userId]);
  }
}
