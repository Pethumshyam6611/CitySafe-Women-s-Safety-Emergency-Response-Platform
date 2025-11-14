import { Router } from 'express';
import {
  addTrustedContact,
  getTrustedContacts,
  updateTrustedContact,
  deleteTrustedContact
} from '../controllers/trustedContactController';
import { protect } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(protect);

router.post('/', addTrustedContact);
router.get('/', getTrustedContacts);
router.put('/:id', updateTrustedContact);
router.delete('/:id', deleteTrustedContact);

export default router;
