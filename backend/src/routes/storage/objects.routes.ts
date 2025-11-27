import { Router, Request, Response } from 'express';
import { ObjectStorageService, ObjectNotFoundError } from '../../services/storage/objectStorage.service';

const router = Router();

router.get('/:objectPath(*)', async (req: Request, res: Response): Promise<void> => {
  const objectPath = `/objects/${req.params.objectPath}`;
  const objectStorageService = new ObjectStorageService();
  try {
    const objectFile = await objectStorageService.getObjectFile(objectPath);
    await objectStorageService.downloadObject(objectFile, res);
  } catch (error) {
    console.error('Error getting object:', error);
    if (error instanceof ObjectNotFoundError) {
      res.sendStatus(404);
      return;
    }
    res.sendStatus(500);
  }
});

export default router;
