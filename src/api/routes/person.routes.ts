import { Router } from 'express';
import { lookupPerson } from '../controllers/person.controller';

const router = Router();

router.get('/person/:personnummer', lookupPerson);

export default router;
