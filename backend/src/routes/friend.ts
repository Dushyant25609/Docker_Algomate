import express from 'express';
import {
  addFriend,
  removeFriend,
  handleFriendRequest,
  unSendRequest,
  pendingRequests,
  acceptedFriends,
} from '../controllers/friend';

const router = express.Router();

// Add friend
router.post('/add', addFriend);
// Remove friend
router.post('/remove', removeFriend);
// Handle friend request (accept/reject)
router.post('/handle-request', handleFriendRequest);
// Unsend friend request
router.post('/unsend-request', unSendRequest);
// ...
router.get('/pending', pendingRequests);
router.get('/all', acceptedFriends);

export default router;
