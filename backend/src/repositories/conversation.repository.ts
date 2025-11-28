import pool from '../config/database';
import { Conversation, ConversationWithDetails, Message, MessageWithSender } from '../types/chat/chat.types';

export class ConversationRepository {
  async findById(id: string): Promise<Conversation | null> {
    const result = await pool.query(
      'SELECT * FROM conversations WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  async findByTaskAndTasker(taskId: string, taskerId: string): Promise<Conversation | null> {
    const result = await pool.query(
      'SELECT * FROM conversations WHERE task_id = $1 AND tasker_id = $2',
      [taskId, taskerId]
    );
    return result.rows[0] || null;
  }

  async findUserConversations(userId: string, limit: number = 20, offset: number = 0): Promise<ConversationWithDetails[]> {
    const result = await pool.query(
      `SELECT 
        c.*,
        t.title as task_title,
        poster.name as poster_name,
        poster.avatar_url as poster_avatar,
        tasker.name as tasker_name,
        tasker.avatar_url as tasker_avatar,
        (
          SELECT COUNT(*) FROM messages m 
          WHERE m.conversation_id = c.id 
          AND m.sender_id != $1 
          AND m.is_read = false
        )::int as unread_count,
        (
          SELECT json_build_object('id', lm.id, 'content', lm.content, 'created_at', lm.created_at)
          FROM messages lm
          WHERE lm.conversation_id = c.id
          ORDER BY lm.created_at DESC
          LIMIT 1
        ) as last_message
      FROM conversations c
      JOIN tasks t ON c.task_id = t.id
      JOIN users poster ON c.poster_id = poster.id
      JOIN users tasker ON c.tasker_id = tasker.id
      WHERE c.poster_id = $1 OR c.tasker_id = $1
      ORDER BY c.last_message_at DESC NULLS LAST, c.created_at DESC
      LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return result.rows;
  }

  async create(taskId: string, posterId: string, taskerId: string, offerId?: string): Promise<Conversation> {
    const result = await pool.query(
      `INSERT INTO conversations (task_id, poster_id, tasker_id, offer_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (task_id, tasker_id) DO UPDATE SET updated_at = NOW()
       RETURNING *`,
      [taskId, posterId, taskerId, offerId || null]
    );
    return result.rows[0];
  }

  async getConversationWithDetails(conversationId: string, userId: string): Promise<ConversationWithDetails | null> {
    const result = await pool.query(
      `SELECT 
        c.*,
        t.title as task_title,
        poster.name as poster_name,
        poster.avatar_url as poster_avatar,
        tasker.name as tasker_name,
        tasker.avatar_url as tasker_avatar,
        (
          SELECT COUNT(*) FROM messages m 
          WHERE m.conversation_id = c.id 
          AND m.sender_id != $2 
          AND m.is_read = false
        )::int as unread_count
      FROM conversations c
      JOIN tasks t ON c.task_id = t.id
      JOIN users poster ON c.poster_id = poster.id
      JOIN users tasker ON c.tasker_id = tasker.id
      WHERE c.id = $1 AND (c.poster_id = $2 OR c.tasker_id = $2)`,
      [conversationId, userId]
    );
    return result.rows[0] || null;
  }

  async isParticipant(conversationId: string, userId: string): Promise<boolean> {
    const result = await pool.query(
      'SELECT 1 FROM conversations WHERE id = $1 AND (poster_id = $2 OR tasker_id = $2)',
      [conversationId, userId]
    );
    return result.rows.length > 0;
  }

  async updateStatus(conversationId: string, status: string): Promise<void> {
    await pool.query(
      'UPDATE conversations SET status = $1 WHERE id = $2',
      [status, conversationId]
    );
  }

  async getTotalUnreadCount(userId: string): Promise<number> {
    const result = await pool.query(
      `SELECT COUNT(*)::int as count 
       FROM messages m
       JOIN conversations c ON m.conversation_id = c.id
       WHERE (c.poster_id = $1 OR c.tasker_id = $1)
       AND m.sender_id != $1
       AND m.is_read = false`,
      [userId]
    );
    return result.rows[0]?.count || 0;
  }

  async getTotalConversationsCount(userId: string): Promise<number> {
    const result = await pool.query(
      `SELECT COUNT(*)::int as count 
       FROM conversations 
       WHERE poster_id = $1 OR tasker_id = $1`,
      [userId]
    );
    return result.rows[0]?.count || 0;
  }
}

export class MessageRepository {
  async create(conversationId: string, senderId: string, content: string): Promise<Message> {
    const result = await pool.query(
      `INSERT INTO messages (conversation_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [conversationId, senderId, content]
    );
    return result.rows[0];
  }

  async findByConversation(conversationId: string, limit: number = 50, offset: number = 0): Promise<MessageWithSender[]> {
    const result = await pool.query(
      `SELECT 
        m.*,
        u.name as sender_name,
        u.avatar_url as sender_avatar
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.conversation_id = $1
      ORDER BY m.created_at DESC
      LIMIT $2 OFFSET $3`,
      [conversationId, limit, offset]
    );
    return result.rows.reverse();
  }

  async markAsRead(conversationId: string, userId: string): Promise<void> {
    await pool.query(
      `UPDATE messages 
       SET is_read = true 
       WHERE conversation_id = $1 
       AND sender_id != $2 
       AND is_read = false`,
      [conversationId, userId]
    );
  }

  async getLastMessage(conversationId: string): Promise<Message | null> {
    const result = await pool.query(
      'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT 1',
      [conversationId]
    );
    return result.rows[0] || null;
  }
}

export const conversationRepository = new ConversationRepository();
export const messageRepository = new MessageRepository();
