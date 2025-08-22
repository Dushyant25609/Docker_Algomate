import { Request, Response } from 'express';
import prisma from '../prisma/prisma';
import { User } from '../models/user';
import { Avatar } from '../models/avatar/avatar';

export const getAvatar = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = req.user as User;
    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const username = user.username;

    const avatar = await prisma.avatar.findUnique({
      where: {
        username,
      },
    });

    if (!avatar) {
      res.status(404).json({ message: 'Avatar not found' });
      return;
    }

    res.json(avatar);
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error retrieving avatar', error: error as string });
  }
};

export const createAvatar = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = req.user as User;
    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const avatarData = req.body as Avatar;
    // Check if avatar already exists
    const existingAvatar = await prisma.avatar.findUnique({
      where: { username: user.username },
    });
    if (existingAvatar) {
      res.status(400).json({ message: 'Avatar already exists for this user' });
      return;
    }
    const data = {
      username: user.username,
      ...avatarData,
    };
    const avatar = await prisma.avatar.create({
      data: {
        accessories: data.accessory,
        bodies: data.body,
        faces: data.face,
        facialHair: data.facialHair,
        hair: data.hair,
        backgrounds: data.background as {},
        username: data.username,
      },
    });

    res.status(201).json(avatar);
  } catch (error) {
    res.status(500).json({ message: 'Error creating avatar', error: error });
  }
};

export const updateAvatar = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = req.user as User;
    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const avatarUpdates = req.body; // Allows partial updates

    // Check if avatar exists
    const existingAvatar = await prisma.avatar.findUnique({
      where: { username: user.username },
    });
    if (!existingAvatar) {
      res.status(404).json({ message: 'Avatar not found' });
      return;
    }

    const avatarData: Partial<Avatar> = { ...avatarUpdates };
    const avatar = await prisma.avatar.update({
      where: { username: user.username },
      data: {
        accessories: avatarData.accessory,
        bodies: avatarData.body,
        faces: avatarData.face,
        facialHair: avatarData.facialHair,
        hair: avatarData.hair,
        backgrounds: avatarData.background as {},
      },
    });

    res.json(avatar);
  } catch (error) {
    res.status(500).json({ message: 'Error updating avatar', error: error });
  }
};
