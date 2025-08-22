import express from 'express';
import { getUser, searchUsers, updateUser } from '../controllers/user';

const router = express.Router();

// Apply the validation middleware to the routes
router.get('/', getUser); // No validation needed for GET
router.put('/update', updateUser);
router.get('/search', searchUsers);

export default router;
