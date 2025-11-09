/**
 * Controller для получения списка категорий
 */

import { Request, Response, NextFunction } from 'express';
import { CategoryRepository } from '../../repositories/category.repository';
import { successResponse } from '../../utils/response';

export const listCategoriesController = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const categories = await CategoryRepository.findAll();
    
    successResponse(res, 'Категории получены успешно', { categories });
  } catch (error) {
    next(error);
  }
};
