import { Request, Response } from 'express';
import prisma from '../prisma/prisma';
import { User } from '../models/user';
import { Friend } from '../models/friend';

export const addFriend = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = req.user as User;
    const username = req.body.username as string;
    if (!username) {
      res.status(400).json({ message: 'Username is required' });
      return;
    }

    if (user.username === username) {
      res.status(400).json({ message: 'You cannot add yourself' });
      return;
    }

    const userFriends = (user.friends as Friend) || {
      pending: [],
      accepted: [],
    };
    // Ensure pending is always an array
    if (!userFriends.pending) userFriends.pending = [];

    if (
      userFriends.pending &&
      userFriends.pending.some((friend) => friend.username === username)
    ) {
      res.status(400).json({ message: 'Friend request already exists' });
      return;
    }
    if (userFriends.accepted && userFriends.accepted.includes(username)) {
      res.status(400).json({ message: 'Already friends' });
      return;
    }

    const friend = (await prisma.user.findUnique({
      where: { username },
    })) as unknown as User;

    if (!friend) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Update both users' friend lists
    await prisma.user.update({
      where: { username: user.username },
      data: {
        friends: {
          pending: [...userFriends.pending, { type: 'sent', username }],
          accepted: userFriends.accepted,
        },
      },
    });

    const friendFriends = (friend.friends as Friend) || {
      pending: [],
      accepted: [],
    };
    if (!friendFriends.pending) friendFriends.pending = [];
    await prisma.user.update({
      where: { username: username },
      data: {
        friends: {
          pending: [
            ...friendFriends.pending,
            { type: 'received', username: user.username },
          ],
          accepted: friendFriends.accepted,
        },
      },
    });

    res.status(200).json({ message: 'Friend added successfully' });
  } catch (error) {
    console.error('Error adding friend:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const removeFriend = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const username = req.body.username as string;
    const user = req.user as User;

    const friend = await prisma.user.findUnique({
      where: { username },
    });

    if (!friend) {
      res.status(404).json({ message: 'Friend not found' });
      return;
    }

    // Initialize friends array if it doesn't exist and check if they are actually friends
    if (!(user.friends?.accepted || []).includes(username)) {
      res.status(400).json({ message: 'Not friends' });
      return;
    }

    // Remove friend from both users' friend lists
    // Ensure user.friends is properly initialized and structured
    const userFriends = (user.friends as Friend) || {
      pending: [],
      accepted: [],
    };

    await prisma.user.update({
      where: { username: user.username },
      data: {
        friends: {
          pending: JSON.parse(JSON.stringify(user.friends.pending)) || [],
          accepted: (userFriends.accepted || []).filter(
            (friendName) => friendName !== username
          ),
        },
      },
    });

    // Ensure friend.friends is properly initialized and structured
    const friendFriends = (friend.friends as unknown as Friend) || {
      pending: [],
      accepted: [],
    };

    await prisma.user.update({
      where: { username: username },
      data: {
        friends: {
          pending: JSON.parse(JSON.stringify(friendFriends.pending)) || [],
          accepted: (friendFriends.accepted || []).filter(
            (friendName) => friendName !== user.username
          ),
        },
      },
    });

    res.status(200).json({ message: 'Friend removed successfully' });
  } catch (error) {
    console.error('Error removing friend:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const handleFriendRequest = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = req.user as User;
    const { username, action } = req.body;

    if (!username || !action) {
      res.status(400).json({ message: 'Username and action are required' });
      return;
    }

    if (action !== 'accept' && action !== 'reject') {
      res.status(400).json({
        message: 'Invalid action. Must be either "accept" or "reject"',
      });
      return;
    }

    // Ensure pending is always an array before finding
    const pendingArray = user.friends?.pending || [];
    // Check if there's a pending request from this user
    const pendingRequest = pendingArray.find(
      (friend) => friend.username === username && friend.type === 'received'
    );

    if (!pendingRequest) {
      res
        .status(400)
        .json({ message: 'No pending friend request from this user' });
      return;
    }

    const friend = (await prisma.user.findUnique({
      where: { username },
    })) as unknown as User;

    if (!friend) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (action === 'accept') {
      // Update both users' friend lists
      const userAcceptedFriends = [...(user.friends.accepted || []), username];
      const friendAcceptedFriends = [
        ...(friend.friends.accepted || []),
        user.username,
      ];

      await prisma.user.update({
        where: { username: user.username },
        data: {
          friends: {
            accepted: userAcceptedFriends,
            pending: [
              ...(user.friends?.pending || []).filter(
                (f) => f.username !== username
              ),
            ] as [],
          },
        },
      });

      await prisma.user.update({
        where: { username },
        data: {
          friends: {
            accepted: friendAcceptedFriends,
            pending: [
              ...(friend.friends?.pending || []).filter(
                (f) => f.username !== user.username
              ),
            ] as [],
          },
        },
      });

      res.status(200).json({ message: 'Friend request accepted' });
    } else {
      // Reject: Remove the pending request
      await prisma.user.update({
        where: { username: user.username },
        data: {
          friends: {
            accepted: user.friends?.accepted || [],
            pending: (user.friends?.pending || []).filter(
              (f) => f.username !== username
            ) as [],
          },
        },
      });

      await prisma.user.update({
        where: { username },
        data: {
          friends: {
            accepted: friend.friends?.accepted || [],
            pending: (friend.friends?.pending || []).filter(
              (f) => f.username !== user.username
            ) as [],
          },
        },
      });

      res.status(200).json({ message: 'Friend request rejected' });
    }
  } catch (error) {
    console.error('Error handling friend request:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const unSendRequest = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = req.user as User;
    const { username } = req.body as { username: string };
    if (!username) {
      res.status(400).json({ message: 'Username is required' });
      return;
    }
    if (user.username === username) {
      res.status(400).json({ message: 'You cannot remove yourself' });
      return;
    }
    const friend = (await prisma.user.findUnique({
      where: { username },
    })) as unknown as User;
    if (!friend) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    if (
      friend.friends.pending.some((friend) => friend.username !== user.username)
    ) {
      res.status(400).json({ message: 'No pending friend request' });
      return;
    }
    await prisma.user.update({
      where: { username: user.username },
      data: {
        friends: {
          pending: (user.friends?.pending || []).filter(
            (f) => f.username !== username
          ) as [],
        },
      },
    });
    await prisma.user.update({
      where: { username },
      data: {
        friends: {
          pending: (friend.friends?.pending || []).filter(
            (f) => f.username !== user.username
          ) as [],
        },
      },
    });
    res.status(200).json({ message: 'Friend request removed' });
  } catch (error) {
    console.error('Error removing friend request:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const pendingRequests = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = req.user as User;
    const pending = user.friends?.pending || [];
    const pendingUsers = await prisma.avatar.findMany({
      where: {
        username: { in: pending.map((f) => f.username) },
      },
    });
    res.status(200).json({ requests: pending, avatars: pendingUsers });
  } catch (error) {
    console.error('Error getting pending requests:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const acceptedFriends = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = req.user as User;
    const accepted = user.friends?.accepted || [];

    // Fetch avatars for the accepted friends
    const avatarsData = await prisma.avatar.findMany({
      where: {
        username: { in: accepted },
      },
    });

    // Create a map for quick lookup: username -> avatar
    const avatarMap = new Map(
      avatarsData.map((avatar) => [avatar.username, avatar])
    );

    // Map accepted usernames to their corresponding avatars, preserving order
    const orderedAvatars = accepted.map(
      (username) => avatarMap.get(username) || null
    );

    res.status(200).json({ friends: accepted, avatars: orderedAvatars });
  } catch (error) {
    console.error('Error getting accepted friends:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
