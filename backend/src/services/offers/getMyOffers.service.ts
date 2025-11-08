/**
 * Сервис получения откликов пользователя
 */

import { OfferRepository } from '../../repositories/offer.repository';
import { ListOffersQueryDto } from '../../types/offers/offer.request.dto';

export class GetMyOffersService {
  static async execute(taskerId: string, filters?: ListOffersQueryDto) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;

    const { offers, total } = await OfferRepository.findByTaskerId(
      taskerId,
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
