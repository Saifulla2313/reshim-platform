/**
 * Repository для работы с таблицей refresh_tokens
 */

import { pool } from '../config/database';

export interface RefreshToken {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  created_at: Date;
  ip_address?: string;
  user_agent?: string;
}

export class RefreshTokenRepository {
  /**
   * Создать refresh token
   */
  static async create(data: {
    user_id: string;
    token_hash: string;
    expires_at: Date;
    ip_address?: string;
    user_agent?: string;
  }): Promise<RefreshToken> {
    const query = `
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address, user_agent)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const result = await pool.query<RefreshToken>(query, [
      data.user_id,
      data.token_hash,
      data.expires_at,
      data.ip_address,
      data.user_agent,
    ]);
    
    return result.rows[0];
  }

  /**
   * Найти refresh token по хешу
   */
  static async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    const query = `
      SELECT * FROM refresh_tokens 
      WHERE token_hash = $1 AND expires_at > CURRENT_TIMESTAMP
    `;
    
    const result = await pool.query<RefreshToken>(query, [tokenHash]);
    return result.rows[0] || null;
  }

  /**
   * Удалить refresh token
   */
  static async deleteByTokenHash(tokenHash: string): Promise<void> {
    const query = 'DELETE FROM refresh_tokens WHERE token_hash = $1';
    await pool.query(query, [tokenHash]);
  }

  /**
   * Удалить все refresh tokens пользователя
   */
  static async deleteAllByUserId(userId: string): Promise<void> {
    const query = 'DELETE FROM refresh_tokens WHERE user_id = $1';
    await pool.query(query, [userId]);
  }

  /**
   * Удалить истекшие токены
   */
  static async deleteExpired(): Promise<number> {
    const query = 'DELETE FROM refresh_tokens WHERE expires_at <= CURRENT_TIMESTAMP';
    const result = await pool.query(query);
    return result.rowCount || 0;
  }

  /**
   * Получить все активные токены пользователя
   */
  static async findAllByUserId(userId: string): Promise<RefreshToken[]> {
    const query = `
      SELECT * FROM refresh_tokens 
      WHERE user_id = $1 AND expires_at > CURRENT_TIMESTAMP
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query<RefreshToken>(query, [userId]);
    return result.rows;
  }
}
