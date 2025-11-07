/**
 * Repository для работы с таблицей categories
 */

import { pool } from '../config/database';

export interface Category {
  id: string;
  name: string;
  icon?: string;
  tasks_count: number;
  created_at: Date;
}

export class CategoryRepository {
  /**
   * Получить все категории
   */
  static async findAll(): Promise<Category[]> {
    const query = 'SELECT * FROM categories ORDER BY name ASC';
    const result = await pool.query<Category>(query);
    
    return result.rows;
  }

  /**
   * Получить категорию по ID
   */
  static async findById(id: string): Promise<Category | null> {
    const query = 'SELECT * FROM categories WHERE id = $1';
    const result = await pool.query<Category>(query, [id]);
    
    return result.rows[0] || null;
  }

  /**
   * Проверить существование категории
   */
  static async exists(id: string): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM categories WHERE id = $1)';
    const result = await pool.query<{ exists: boolean }>(query, [id]);
    
    return result.rows[0].exists;
  }

  /**
   * Создать категорию
   */
  static async create(data: {
    name: string;
    icon?: string;
  }): Promise<Category> {
    const query = `
      INSERT INTO categories (name, icon)
      VALUES ($1, $2)
      RETURNING *
    `;
    
    const result = await pool.query<Category>(query, [data.name, data.icon]);
    return result.rows[0];
  }
}
