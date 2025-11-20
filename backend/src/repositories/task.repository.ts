/**
 * Repository для работы с таблицей tasks
 */

import { pool } from '../config/database';

export interface Task {
  id: string;
  title: string;
  description: string;
  category_id: string;
  poster_id: string;
  assigned_tasker_id?: string | null;
  budget_type: 'negotiable' | 'fixed' | 'hourly';
  budget_min?: number | null;
  budget_max?: number | null;
  hourly_rate?: number | null;
  deadline?: Date;
  location?: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  offers_count: number;
  completed_at?: Date | null;
  cancelled_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface TaskWithDetails extends Task {
  category_name: string;
  poster_name: string;
  poster_avatar?: string;
  poster_rating: number;
}

export class TaskRepository {
  /**
   * Создать задачу
   */
  static async create(data: {
    title: string;
    description: string;
    category_id: string;
    poster_id: string;
    budget_type: 'negotiable' | 'fixed' | 'hourly';
    budget_min?: number;
    budget_max?: number;
    hourly_rate?: number;
    deadline?: Date;
    location?: string;
  }): Promise<Task> {
    const query = `
      INSERT INTO tasks (title, description, category_id, poster_id, budget_type, budget_min, budget_max, hourly_rate, deadline, location)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;
    
    const result = await pool.query<Task>(query, [
      data.title,
      data.description,
      data.category_id,
      data.poster_id,
      data.budget_type,
      data.budget_min || null,
      data.budget_max || null,
      data.hourly_rate || null,
      data.deadline,
      data.location,
    ]);
    
    return result.rows[0];
  }

  /**
   * Получить задачу по ID
   */
  static async findById(id: string): Promise<Task | null> {
    const query = 'SELECT * FROM tasks WHERE id = $1';
    const result = await pool.query<Task>(query, [id]);
    
    return result.rows[0] || null;
  }

  /**
   * Получить задачу с деталями (категория, постер)
   */
  static async findByIdWithDetails(id: string): Promise<TaskWithDetails | null> {
    const query = `
      SELECT 
        t.*,
        c.name as category_name,
        u.name as poster_name,
        u.avatar_url as poster_avatar,
        u.rating as poster_rating
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN users u ON t.poster_id = u.id
      WHERE t.id = $1
    `;
    
    const result = await pool.query<TaskWithDetails>(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Получить список задач с фильтрацией и пагинацией
   */
  static async findAll(filters: {
    category_id?: string;
    status?: string;
    min_budget?: number;
    max_budget?: number;
    location?: string;
    search?: string;
    sort_by?: 'date' | 'price' | 'offers';
    sort_order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }): Promise<{ tasks: TaskWithDetails[]; total: number }> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    // Фильтры
    if (filters.category_id) {
      conditions.push(`t.category_id = $${paramIndex}`);
      values.push(filters.category_id);
      paramIndex++;
    }

    if (filters.status) {
      conditions.push(`t.status = $${paramIndex}`);
      values.push(filters.status);
      paramIndex++;
    }

    if (filters.min_budget !== undefined) {
      conditions.push(`t.budget_max >= $${paramIndex}`);
      values.push(filters.min_budget);
      paramIndex++;
    }

    if (filters.max_budget !== undefined) {
      conditions.push(`t.budget_min <= $${paramIndex}`);
      values.push(filters.max_budget);
      paramIndex++;
    }

    if (filters.location) {
      conditions.push(`t.location ILIKE $${paramIndex}`);
      values.push(`%${filters.location}%`);
      paramIndex++;
    }

    if (filters.search) {
      conditions.push(`(t.title ILIKE $${paramIndex} OR t.description ILIKE $${paramIndex})`);
      values.push(`%${filters.search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Сортировка
    let orderBy = 't.created_at DESC';
    if (filters.sort_by === 'price') {
      orderBy = `t.budget_min ${filters.sort_order === 'asc' ? 'ASC' : 'DESC'}`;
    } else if (filters.sort_by === 'offers') {
      orderBy = `t.offers_count ${filters.sort_order === 'asc' ? 'ASC' : 'DESC'}`;
    } else if (filters.sort_by === 'date') {
      orderBy = `t.created_at ${filters.sort_order === 'asc' ? 'ASC' : 'DESC'}`;
    }

    // Пагинация
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    // Запрос для получения общего количества
    const countQuery = `
      SELECT COUNT(*) as total
      FROM tasks t
      ${whereClause}
    `;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total);

    // Запрос для получения задач
    const tasksQuery = `
      SELECT 
        t.*,
        c.name as category_name,
        u.name as poster_name,
        u.avatar_url as poster_avatar,
        u.rating as poster_rating
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN users u ON t.poster_id = u.id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    
    values.push(limit, offset);
    const tasksResult = await pool.query<TaskWithDetails>(tasksQuery, values);

    return {
      tasks: tasksResult.rows,
      total,
    };
  }

  /**
   * Обновить задачу
   */
  static async update(id: string, data: Partial<Task>): Promise<Task> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    
    const query = `
      UPDATE tasks 
      SET ${fields.join(', ')} 
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query<Task>(query, values);
    return result.rows[0];
  }

  /**
   * Удалить задачу
   */
  static async delete(id: string): Promise<void> {
    const query = 'DELETE FROM tasks WHERE id = $1';
    await pool.query(query, [id]);
  }

  /**
   * Получить задачи пользователя
   */
  static async findByPosterId(posterId: string): Promise<Task[]> {
    const query = `
      SELECT * FROM tasks 
      WHERE poster_id = $1 
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query<Task>(query, [posterId]);
    return result.rows;
  }

  /**
   * Проверить владельца задачи
   */
  static async isOwner(taskId: string, userId: string): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM tasks WHERE id = $1 AND poster_id = $2)';
    const result = await pool.query<{ exists: boolean }>(query, [taskId, userId]);
    
    return result.rows[0].exists;
  }

  /**
   * Обновить статус задачи и исполнителя (для использования в транзакции)
   */
  static async updateStatusAndTaskerWithClient(
    client: any,
    taskId: string,
    status: 'open' | 'in_progress' | 'completed' | 'cancelled',
    assignedTaskerId?: string
  ): Promise<void> {
    const query = `
      UPDATE tasks
      SET 
        status = $1,
        assigned_tasker_id = $2,
        updated_at = NOW()
      WHERE id = $3
    `;

    await client.query(query, [status, assignedTaskerId || null, taskId]);
  }

  /**
   * Завершить задачу (установить статус completed)
   */
  static async completeTask(taskId: string): Promise<Task> {
    const query = `
      UPDATE tasks
      SET 
        status = 'completed',
        completed_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query<Task>(query, [taskId]);
    return result.rows[0];
  }

  /**
   * Отменить задачу (установить статус cancelled)
   */
  static async cancelTask(taskId: string): Promise<Task> {
    const query = `
      UPDATE tasks
      SET 
        status = 'cancelled',
        cancelled_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query<Task>(query, [taskId]);
    return result.rows[0];
  }

  /**
   * Увеличить счетчик выполненных задач у исполнителя
   */
  static async incrementTaskerCompletedTasks(taskerId: string): Promise<void> {
    const query = `
      UPDATE users
      SET 
        completed_tasks = completed_tasks + 1,
        updated_at = NOW()
      WHERE id = $1
    `;

    await pool.query(query, [taskerId]);
  }
}
