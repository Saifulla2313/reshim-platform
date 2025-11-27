/**
 * Repository для работы с таблицей users
 */

import { pool } from '../config/database';
import { User } from '../types';

export class UserRepository {
  /**
   * Создать нового пользователя
   */
  static async create(data: {
    name: string;
    email: string;
    password_hash: string;
  }): Promise<User> {
    const query = `
      INSERT INTO users (name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const result = await pool.query<User>(query, [
      data.name,
      data.email,
      data.password_hash,
    ]);
    
    return result.rows[0];
  }

  /**
   * Найти пользователя по email
   */
  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query<User>(query, [email]);
    
    return result.rows[0] || null;
  }

  /**
   * Найти пользователя по ID
   */
  static async findById(id: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await pool.query<User>(query, [id]);
    
    return result.rows[0] || null;
  }

  /**
   * Проверить существование email
   */
  static async emailExists(email: string): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)';
    const result = await pool.query<{ exists: boolean }>(query, [email]);
    
    return result.rows[0].exists;
  }

  /**
   * Обновить last_login_at
   */
  static async updateLastLogin(userId: string): Promise<void> {
    const query = `
      UPDATE users 
      SET last_login_at = CURRENT_TIMESTAMP 
      WHERE id = $1
    `;
    
    await pool.query(query, [userId]);
  }

  /**
   * Обновить профиль пользователя
   */
  static async update(userId: string, data: Partial<User>): Promise<User> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(userId);
    
    const query = `
      UPDATE users 
      SET ${fields.join(', ')} 
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query<User>(query, values);
    return result.rows[0];
  }

  /**
   * Получить пользователя без пароля (для ответов API)
   */
  static async findByIdWithoutPassword(id: string): Promise<Omit<User, 'password_hash'> | null> {
    const query = `
      SELECT 
        id, name, email, phone, role, avatar_url, bio, location,
        rating, completed_tasks, email_verified,
        has_completed_onboarding, created_at, updated_at
      FROM users 
      WHERE id = $1
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Деактивировать пользователя
   */
  static async deactivate(userId: string): Promise<void> {
    const query = 'UPDATE users SET is_active = false WHERE id = $1';
    await pool.query(query, [userId]);
  }

  /**
   * Активировать пользователя
   */
  static async activate(userId: string): Promise<void> {
    const query = 'UPDATE users SET is_active = true WHERE id = $1';
    await pool.query(query, [userId]);
  }

  /**
   * Обновить пароль пользователя
   */
  static async updatePassword(userId: string, passwordHash: string): Promise<void> {
    const query = `
      UPDATE users 
      SET password_hash = $1, updated_at = NOW()
      WHERE id = $2
    `;
    
    await pool.query(query, [passwordHash, userId]);
  }

  /**
   * Обновить URL аватара
   */
  static async updateAvatarUrl(userId: string, avatarUrl: string): Promise<void> {
    const query = `
      UPDATE users 
      SET avatar_url = $1, updated_at = NOW()
      WHERE id = $2
    `;
    
    await pool.query(query, [avatarUrl, userId]);
  }
}
