/**
 * Repository для работы с таблицей password_reset_tokens
 */

import { pool } from '../config/database';

export interface PasswordResetToken {
  id: string;
  user_id: string;
  token: string;
  expires_at: Date;
  used_at?: Date;
  created_at: Date;
}

export class PasswordResetRepository {
  /**
   * Создать токен сброса пароля
   */
  static async create(data: {
    user_id: string;
    token: string;
    expires_at: Date;
  }): Promise<PasswordResetToken> {
    const query = `
      INSERT INTO password_reset_tokens (user_id, token, expires_at)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const result = await pool.query<PasswordResetToken>(query, [
      data.user_id,
      data.token,
      data.expires_at,
    ]);
    
    return result.rows[0];
  }

  /**
   * Найти токен сброса пароля
   */
  static async findByToken(token: string): Promise<PasswordResetToken | null> {
    const query = `
      SELECT * FROM password_reset_tokens 
      WHERE token = $1 
        AND expires_at > CURRENT_TIMESTAMP 
        AND used_at IS NULL
    `;
    
    const result = await pool.query<PasswordResetToken>(query, [token]);
    return result.rows[0] || null;
  }

  /**
   * Отметить токен как использованный
   */
  static async markAsUsed(token: string): Promise<void> {
    const query = `
      UPDATE password_reset_tokens 
      SET used_at = CURRENT_TIMESTAMP 
      WHERE token = $1
    `;
    
    await pool.query(query, [token]);
  }

  /**
   * Удалить все неиспользованные токены пользователя
   */
  static async deleteAllByUserId(userId: string): Promise<void> {
    const query = `
      DELETE FROM password_reset_tokens 
      WHERE user_id = $1 AND used_at IS NULL
    `;
    
    await pool.query(query, [userId]);
  }

  /**
   * Удалить истекшие токены
   */
  static async deleteExpired(): Promise<number> {
    const query = `
      DELETE FROM password_reset_tokens 
      WHERE expires_at <= CURRENT_TIMESTAMP OR used_at IS NOT NULL
    `;
    
    const result = await pool.query(query);
    return result.rowCount || 0;
  }
}
