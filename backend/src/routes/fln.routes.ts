import { Router, Response } from 'express';
import { prisma } from '../database/prisma';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Student submits a completed 10-question FLN test result
router.post('/results', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const testNumber = Number(req.body?.testNumber) || 1;
    const score = Math.max(0, Number(req.body?.score) || 0);
    const total = Math.max(1, Number(req.body?.total) || 10);

    const result = await prisma.flnTestResult.create({
      data: {
        studentId: userId,
        testNumber,
        score,
        total,
      },
    });

    res.status(201).json({ result });
  } catch (error: any) {
    console.error('Error saving FLN test result:', error);
    res.status(500).json({ error: 'Failed to save FLN test result' });
  }
});

// Student fetches their own FLN test history
router.get('/my-results', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const results = await prisma.flnTestResult.findMany({
      where: { studentId: userId },
      orderBy: { completedAt: 'desc' },
    });

    res.json({ results });
  } catch (error: any) {
    console.error('Error fetching student FLN results:', error);
    res.status(500).json({ error: 'Failed to fetch FLN results' });
  }
});

// Teacher / Admin fetches all students' FLN test marks
router.get('/teacher-results', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const role = req.user?.role;
    if (role !== 'TEACHER' && role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only teachers or admins can view student FLN marks' });
    }

    const results = await prisma.flnTestResult.findMany({
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: {
              select: {
                standard: true,
                division: true,
                rollNumber: true,
              },
            },
          },
        },
      },
      orderBy: { completedAt: 'desc' },
    });

    res.json({ results });
  } catch (error: any) {
    console.error('Error fetching teacher FLN results:', error);
    res.status(500).json({ error: 'Failed to fetch student FLN marks' });
  }
});

export default router;
