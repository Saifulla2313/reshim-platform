/**
 * Сервис получения откликов на задачи пользователя (для заказчика)
 */

import { OfferRepository } from '../../repositories/offer.repository';
import { ListOffersQueryDto } from '../../types/offers/offer.request.dto';

export class GetOffersForMyTasksService {
  static async execute(posterId: string, filters?: ListOffersQueryDto) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;

    const { offers, total } = await OfferRepository.findOffersForPosterTasks(
      posterId,
      {
        status: filters?.status,
        page,
        limit,
      }
    );

    const totalPages = Math.ceil(total / limit);

    return {
      offers,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }
}
