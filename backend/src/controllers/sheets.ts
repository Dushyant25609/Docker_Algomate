import { Request, Response } from 'express';
import prisma from '../prisma/prisma';
import { User } from '../models/user';
import { Sheet } from '../models/sheets';

// Controller to save user's selected sheets
export const saveUserSheets = async (req: Request, res: Response) => {
  try {
    const user = req.user as User; // Assuming user info is attached by auth middleware
    const sheets = req.body as Sheet; // Array of sheet identifiers

    if (!sheets) {
      return res.status(400).json({ error: 'No sheets provided' });
    }
    // Use upsert to handle both creation and update in a single operation
    const savedSheets = await prisma.sheet.upsert({
      where: { username: user.username },
      create: {
        username: user.username,
        blind75: sheets.blind75,
        algoMaster: sheets.algoMaster,
        cses: sheets.cses,
        cp31: sheets.cp31,
        dp: sheets.dp,
        ladder: sheets.ladder,
        loveBabbar: sheets.loveBabbar,
        neetcode: sheets.neetcode,
        striverSde: sheets.striverSde,
        top150: sheets.top150,
      },
      update: {
        blind75: { push: sheets.blind75 },
        algoMaster: { push: sheets.algoMaster },
        cses: { push: sheets.cses },
        cp31: { push: sheets.cp31 },
        dp: { push: sheets.dp },
        ladder: { push: sheets.ladder },
        loveBabbar: { push: sheets.loveBabbar },
        neetcode: { push: sheets.neetcode },
        striverSde: { push: sheets.striverSde },
        top150: { push: sheets.top150 },
      },
    });

    return res.status(200).json({
      message: 'Sheets saved successfully',
      data: savedSheets,
    });
  } catch (error) {
    console.error('Error saving sheets:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Controller to get user's saved sheets
export const getUserSheets = async (req: Request, res: Response) => {
  try {
    const user = req.user as User;

    const userSheets = await prisma.sheet.findUnique({
      where: { username: user.username },
    });

    if (!userSheets) {
      return res.status(404).json({ error: 'No sheets found for this user' });
    }

    return res.status(200).json({
      data: userSheets,
    });
  } catch (error) {
    console.error('Error fetching sheets:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
