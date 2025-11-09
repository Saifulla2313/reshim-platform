/**
 * Сервис для создания уведомлений
 */

import { NotificationRepository } from '../../repositories/notification.repository';

export type NotificationType =
  | 'new_offer'
  | 'offer_accepted'
  | 'offer_rejected'
  | 'task_completed'
  | 'task_cancelled'
  | 'new_review'
  | 'deadline_reminder';

export class CreateNotificationService {
  /**
   * Создать уведомление
   */
  static async createNotification(data: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    relatedId?: string;
  }): Promise<void> {
    await NotificationRepository.create({
      user_id: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      related_id: data.relatedId,
    });
  }

  /**
   * Уведомление о новом отклике на задачу
   */
  static async notifyNewOffer(data: {
    taskOwnerId: string;
    taskTitle: string;
    taskerName: string;
    taskId: string;
  }): Promise<void> {
    await this.createNotification({
      userId: data.taskOwnerId,
      type: 'new_offer',
      title: 'Новый отклик на вашу задачу',
      message: `${data.taskerName} откликнулся на задачу "${data.taskTitle}"`,
      relatedId: data.taskId,
    });
  }

  /**
   * Уведомление о принятии отклика
   */
  static async notifyOfferAccepted(data: {
    taskerId: string;
    taskTitle: string;
    taskId: string;
  }): Promise<void> {
    await this.createNotification({
      userId: data.taskerId,
      type: 'offer_accepted',
      title: 'Ваш отклик принят!',
      message: `Ваш отклик на задачу "${data.taskTitle}" был принят`,
      relatedId: data.taskId,
    });
  }

  /**
   * Уведомление об отклонении отклика
   */
  static async notifyOfferRejected(data: {
    taskerId: string;
    taskTitle: string;
    taskId: string;
  }): Promise<void> {
    await this.createNotification({
      userId: data.taskerId,
      type: 'offer_rejected',
      title: 'Ваш отклик отклонен',
      message: `Ваш отклик на задачу "${data.taskTitle}" был отклонен`,
      relatedId: data.taskId,
    });
  }

  /**
   * Уведомление о завершении задачи
   */
  static async notifyTaskCompleted(data: {
    taskerId: string;
    taskTitle: string;
    taskId: string;
  }): Promise<void> {
    await this.createNotification({
      userId: data.taskerId,
      type: 'task_completed',
      title: 'Задача завершена',
      message: `Задача "${data.taskTitle}" была завершена. Вы можете оставить отзыв`,
      relatedId: data.taskId,
    });
  }

  /**
   * Уведомление об отмене задачи
   */
  static async notifyTaskCancelled(data: {
    taskerId: string;
    taskTitle: string;
    taskId: string;
  }): Promise<void> {
    await this.createNotification({
      userId: data.taskerId,
      type: 'task_cancelled',
      title: 'Задача отменена',
      message: `Задача "${data.taskTitle}" была отменена заказчиком`,
      relatedId: data.taskId,
    });
  }

  /**
   * Уведомление о новом отзыве
   */
  static async notifyNewReview(data: {
    userId: string;
    reviewerName: string;
    rating: number;
    taskTitle: string;
    taskId: string;
  }): Promise<void> {
    await this.createNotification({
      userId: data.userId,
      type: 'new_review',
      title: 'Новый отзыв',
      message: `${data.reviewerName} оставил отзыв (${data.rating}⭐) о задаче "${data.taskTitle}"`,
      relatedId: data.taskId,
    });
  }
}
