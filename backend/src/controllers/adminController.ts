import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../database/prisma';
import { enrichWithStepByStepSolution } from '../ai/stepByStepSolver';
import {
  getCanonicalSubjectName,
  ensureSubjectInDatabase,
  isValidTeacherSubject,
  TEACHER_SUBJECTS,
  getTeacherAssignedSubjects
} from '../utils/subjectConstants';

export const getAdminOverview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentsCount = await prisma.user.count({ where: { role: 'STUDENT' } });
    const teachersCount = await prisma.user.count({ where: { role: { in: ['TEACHER', 'ADMIN'] } } });
    const subjectsCount = await prisma.subject.count();
    const questionsCount = await prisma.question.count();
    const testsCount = await prisma.test.count();
    const attemptsCount = await prisma.testAttempt.count();

    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      include: {
        profile: true,
        _count: {
          select: { attempts: true }
        }
      }
    });

    const teachers = await prisma.user.findMany({
      where: { role: { in: ['TEACHER', 'ADMIN'] } },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        teacherSubject: true,
        teachingSubjects: true,
        createdAt: true,
        teacherSubjects: {
          include: { subject: true }
        },
        subjectMappings: {
          include: { subject: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const recentAttempts = await prisma.testAttempt.findMany({
      include: {
        user: { select: { name: true, email: true } },
        test: { include: { subject: true } }
      },
      orderBy: { completedAt: 'desc' },
      take: 10
    });

    res.json({
      counts: {
        studentsCount,
        teachersCount,
        subjectsCount,
        questionsCount,
        testsCount,
        attemptsCount
      },
      teachers: teachers.map(t => {
        const tsObjs = (t.teacherSubjects || []).map(ts => ts.subject);
        const smObjs = (t.subjectMappings || []).map(sm => sm.subject);
        const combined = tsObjs.length > 0 ? tsObjs : smObjs;
        let subjectsList = Array.from(new Set(combined.map(s => s.name)));
        if (subjectsList.length === 0 && (t.teacherSubject || t.teachingSubjects)) {
          const raw = t.teachingSubjects || t.teacherSubject || '';
          subjectsList = Array.from(new Set(raw.split(',').map(s => s.trim()).filter(Boolean)));
        }

        return {
          id: t.id,
          name: t.name,
          email: t.email,
          role: t.role,
          subjects: subjectsList,
          subject: subjectsList.join(', ') || 'Not Assigned',
          teacherSubject: subjectsList[0] || t.teacherSubject || 'Not Assigned',
          teachingSubjects: subjectsList.join(', ') || t.teachingSubjects,
          teacherSubjects: combined,
          status: 'Active',
          createdAt: t.createdAt
        };
      }),
      students: students.map(s => ({
        id: s.id,
        name: s.name,
        email: s.email,
        mobileNumber: s.mobileNumber || s.profile?.mobileNumber || '',
        rollNumber: s.profile?.rollNumber || '',
        udiseCode: s.profile?.udiseCode || '',
        standard: s.profile?.standard || 'Standard 8',
        streakCount: s.profile?.streakCount || 0,
        points: s.profile?.points || 0,
        testsAttempted: s._count.attempts,
        createdAt: s.createdAt
      })),
      recentAttempts: recentAttempts.map(ra => ({
        id: ra.id,
        studentName: ra.user.name,
        testTitle: ra.test.title,
        testTitleGu: ra.test.titleGu || ra.test.title,
        subjectName: ra.test.subject.name,
        subjectNameGu: ra.test.subject.nameGu || ra.test.subject.name,
        percentage: ra.percentage,
        completedAt: ra.completedAt
      }))
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin overview' });
  }
};

export const createSubject = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, nameGu, code, icon, description, descriptionGu, standard } = req.body;
    const trimmedName = (name || '').trim();
    const trimmedCode = (code || '').trim();
    const targetStandard = (standard || 'Standard 8').trim();

    if (!trimmedName || !trimmedCode) {
      return res.status(400).json({ error: 'Subject name and code are required' });
    }

    const existingName = await prisma.subject.findFirst({
      where: { name: trimmedName, standard: targetStandard }
    });
    if (existingName) {
      return res.status(400).json({
        error: `Subject "${trimmedName}" already exists for ${targetStandard}`
      });
    }

    const existingCode = await prisma.subject.findFirst({
      where: { code: trimmedCode, standard: targetStandard }
    });
    if (existingCode) {
      return res.status(400).json({
        error: `Subject code "${trimmedCode}" is already in use for ${targetStandard}`
      });
    }

    const subject = await prisma.subject.create({
      data: {
        name: trimmedName,
        nameGu: (nameGu || trimmedName).trim(),
        code: trimmedCode,
        standard: targetStandard,
        icon: icon || 'book',
        description: description?.trim() || null,
        descriptionGu: descriptionGu?.trim() || null,
        chapters: {
          create: {
            name: 'General Concepts',
            nameGu: 'સામાન્ય ખ્યાલો',
            order: 1,
            topics: {
              create: {
                name: 'Core Topics',
                nameGu: 'મુખ્ય મુદ્દાઓ',
                description: 'Default topic for ' + trimmedName,
                descriptionGu: trimmedName + ' માટે મૂળભૂત વિષય'
              }
            }
          }
        }
      },
      include: {
        chapters: {
          include: { topics: true }
        }
      }
    });

    res.status(201).json({ message: 'Subject created successfully', subject });
  } catch (error: any) {
    console.error('Create subject error:', error);
    if (error?.code === 'P2002') {
      return res.status(400).json({ error: 'A subject with this name or code already exists for this standard' });
    }
    res.status(500).json({ error: 'Failed to create subject' });
  }
};

export const updateSubject = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, nameGu, code, standard, description, descriptionGu } = req.body;

    const subject = await prisma.subject.update({
      where: { id },
      data: {
        name: name?.trim(),
        nameGu: nameGu?.trim(),
        code: code?.trim(),
        standard,
        description,
        descriptionGu
      }
    });

    res.json({ message: 'Subject updated successfully', subject });
  } catch (error: any) {
    console.error('Update subject error:', error);
    if (error?.code === 'P2002') {
      return res.status(400).json({ error: 'A subject with this name or code already exists for this standard' });
    }
    res.status(500).json({ error: 'Failed to update subject' });
  }
};

export const deleteSubject = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.subject.delete({ where: { id } });
    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    console.error('Delete subject error:', error);
    res.status(500).json({ error: 'Failed to delete subject' });
  }
};

export const createChapter = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { subjectId, name, nameGu, order } = req.body;
    const trimmedName = (name || '').trim();
    if (!subjectId || !trimmedName) {
      return res.status(400).json({ error: 'Subject and chapter name are required' });
    }

    const chapter = await prisma.chapter.create({
      data: {
        subjectId,
        name: trimmedName,
        nameGu: (nameGu || trimmedName).trim(),
        order: order ? parseInt(order) : 1,
        topics: {
          create: {
            name: 'Core Topics',
            nameGu: 'મુખ્ય મુદ્દાઓ',
            description: 'Default topic for ' + trimmedName,
            descriptionGu: trimmedName + ' માટે મૂળભૂત મુદ્દો'
          }
        }
      },
      include: { topics: true }
    });

    res.status(201).json({ message: 'Chapter created successfully', chapter });
  } catch (error) {
    console.error('Create chapter error:', error);
    res.status(500).json({ error: 'Failed to create chapter' });
  }
};

export const createTopic = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { chapterId, name, nameGu, description, descriptionGu } = req.body;
    if (!chapterId || !name) return res.status(400).json({ error: 'ChapterId and topic name are required' });

    const topic = await prisma.topic.create({
      data: { chapterId, name, nameGu: nameGu || name, description, descriptionGu }
    });

    res.status(201).json({ message: 'Topic created successfully', topic });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create topic' });
  }
};

export const getQuestions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const questions = await prisma.question.findMany({
      include: {
        options: true,
        topic: {
          include: {
            chapter: {
              include: {
                subject: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ questions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
};

export const addQuestion = async (req: AuthenticatedRequest, res: Response) => {
  try {
    let { topicId, subjectId, questionText, questionTextGu, explanation, explanationGu, difficulty, options } = req.body;

    if (!questionText || !options || options.length < 2) {
      return res.status(400).json({ error: 'Question text and at least 2 options are required' });
    }

    if (!topicId && subjectId) {
      let chapter = await prisma.chapter.findFirst({
        where: { subjectId },
        include: { topics: true }
      });
      if (!chapter) {
        chapter = await prisma.chapter.create({
          data: {
            subjectId,
            name: 'General Concepts',
            nameGu: 'સામાન્ય ખ્યાલો',
            order: 1,
            topics: {
              create: { name: 'Core Topics', nameGu: 'મુખ્ય મુદ્દાઓ', description: 'Default topic', descriptionGu: 'મૂળભૂત વિષય' }
            }
          },
          include: { topics: true }
        });
      }
      if (chapter.topics.length === 0) {
        const topic = await prisma.topic.create({
          data: { chapterId: chapter.id, name: 'Core Topics', nameGu: 'મુખ્ય મુદ્દાઓ', description: 'Default topic', descriptionGu: 'મૂળભૂત વિષય' }
        });
        topicId = topic.id;
      } else {
        topicId = chapter.topics[0].id;
      }
    }

    if (!topicId) {
      return res.status(400).json({ error: 'Please select a Subject or Topic for this question' });
    }

    const question = await prisma.question.create({
      data: {
        topicId,
        questionText,
        questionTextGu: questionTextGu || questionText,
        explanation,
        explanationGu: explanationGu || explanation,
        difficulty: difficulty || 'MEDIUM',
        options: {
          create: options.map((o: any) => ({
            optionText: o.optionText,
            optionTextGu: o.optionTextGu || o.optionText,
            isCorrect: Boolean(o.isCorrect)
          }))
        }
      },
      include: { options: true }
    });

    res.status(201).json({ message: 'Question added successfully', question });
  } catch (error) {
    console.error('Add question error:', error);
    res.status(500).json({ error: 'Failed to add question' });
  }
};

export const updateQuestion = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { questionText, questionTextGu, explanation, explanationGu, difficulty, options, topicId } = req.body;

    await prisma.questionOption.deleteMany({ where: { questionId: id } });

    const updatedQuestion = await prisma.question.update({
      where: { id },
      data: {
        questionText,
        questionTextGu: questionTextGu || questionText,
        explanation,
        explanationGu: explanationGu || explanation,
        difficulty: difficulty || 'MEDIUM',
        ...(topicId ? { topicId } : {}),
        options: {
          create: options.map((o: any) => ({
            optionText: o.optionText,
            optionTextGu: o.optionTextGu || o.optionText,
            isCorrect: Boolean(o.isCorrect)
          }))
        }
      },
      include: { options: true }
    });

    res.json({ message: 'Question updated successfully', question: updatedQuestion });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ error: 'Failed to update question' });
  }
};

export const deleteQuestion = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.question.delete({ where: { id } });
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ error: 'Failed to delete question' });
  }
};

export const getAdminTests = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { subjectId, standard, search } = req.query;

    const where: any = {};
    if (subjectId && subjectId !== 'ALL') {
      where.subjectId = String(subjectId);
    }
    if (standard && standard !== 'ALL') {
      where.subject = { standard: String(standard) };
    }
    if (search) {
      const q = String(search).trim();
      where.OR = [
        { title: { contains: q } },
        { titleGu: { contains: q } },
        { description: { contains: q } },
        { subject: { name: { contains: q } } }
      ];
    }

    const tests = await prisma.test.findMany({
      where,
      include: {
        subject: true,
        testQuestions: {
          include: {
            question: {
              include: {
                options: true,
                topic: {
                  include: {
                    chapter: true
                  }
                }
              }
            }
          },
          orderBy: { order: 'asc' }
        },
        attempts: {
          select: {
            id: true,
            score: true,
            maxScore: true,
            percentage: true,
            completedAt: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedTests = tests.map(test => {
      const attemptsCount = test.attempts.length;
      const avgPercentage = attemptsCount > 0
        ? Math.round(test.attempts.reduce((sum, a) => sum + a.percentage, 0) / attemptsCount)
        : 0;
      const passCount = test.attempts.filter(a => a.percentage >= test.passPercentage).length;

      return {
        id: test.id,
        title: test.title,
        titleGu: test.titleGu || test.title,
        description: test.description,
        descriptionGu: test.descriptionGu,
        subjectId: test.subjectId,
        subjectName: test.subject.name,
        subjectNameGu: test.subject.nameGu || test.subject.name,
        standard: test.subject.standard,
        difficulty: test.difficulty,
        durationMinutes: test.durationMinutes,
        passPercentage: test.passPercentage,
        createdAt: test.createdAt,
        questionsCount: test.testQuestions.length,
        attemptsCount,
        avgPercentage,
        passCount,
        questions: test.testQuestions.map(tq => ({
          id: tq.question.id,
          order: tq.order,
          questionText: tq.question.questionText,
          questionTextGu: tq.question.questionTextGu,
          difficulty: tq.question.difficulty,
          explanation: tq.question.explanation,
          explanationGu: tq.question.explanationGu,
          topicName: tq.question.topic?.name,
          topicNameGu: tq.question.topic?.nameGu,
          chapterName: tq.question.topic?.chapter?.name,
          chapterNameGu: tq.question.topic?.chapter?.nameGu,
          options: tq.question.options
        }))
      };
    });

    res.json({ tests: formattedTests });
  } catch (error) {
    console.error('getAdminTests error:', error);
    res.status(500).json({ error: 'Failed to fetch tests' });
  }
};

export const createTest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      title,
      titleGu,
      description,
      descriptionGu,
      subjectId,
      difficulty,
      durationMinutes,
      passPercentage,
      questionIds = [],
      customQuestions = []
    } = req.body;

    if (!title || !subjectId) {
      return res.status(400).json({ error: 'Title and subjectId are required' });
    }

    const finalQuestionIds: string[] = [...(questionIds || [])];

    // If teacher authored custom questions on the fly, persist them first
    if (Array.isArray(customQuestions) && customQuestions.length > 0) {
      for (const cq of customQuestions) {
        if (cq.questionText && cq.topicId && Array.isArray(cq.options) && cq.options.length > 0) {
          const createdQ = await prisma.question.create({
            data: {
              topicId: cq.topicId,
              questionText: cq.questionText,
              questionTextGu: cq.questionTextGu || cq.questionText,
              explanation: cq.explanation || '',
              explanationGu: cq.explanationGu || cq.explanation || '',
              difficulty: cq.difficulty || difficulty || 'MEDIUM',
              options: {
                create: cq.options.map((o: any) => ({
                  optionText: o.optionText,
                  optionTextGu: o.optionTextGu || o.optionText,
                  isCorrect: Boolean(o.isCorrect)
                }))
              }
            }
          });
          finalQuestionIds.push(createdQ.id);
        }
      }
    }

    const test = await prisma.test.create({
      data: {
        title,
        titleGu: titleGu || title,
        description: description || '',
        descriptionGu: descriptionGu || description || '',
        subjectId,
        difficulty: difficulty || 'MEDIUM',
        durationMinutes: durationMinutes ? parseInt(durationMinutes) : 15,
        passPercentage: passPercentage !== undefined ? parseFloat(passPercentage) : 60.0,
        ...(finalQuestionIds.length > 0
          ? {
              testQuestions: {
                create: finalQuestionIds.map((qId: string, idx: number) => ({
                  questionId: qId,
                  order: idx + 1
                }))
              }
            }
          : {})
      },
      include: {
        subject: true,
        testQuestions: {
          include: {
            question: {
              include: {
                options: true
              }
            }
          }
        }
      }
    });

    res.status(201).json({ message: 'Test created successfully', test });
  } catch (error) {
    console.error('createTest error:', error);
    res.status(500).json({ error: 'Failed to create test' });
  }
};

export const deleteTest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const existing = await prisma.test.findUnique({
      where: { id },
      include: { attempts: { select: { id: true } } }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Test not found' });
    }

    const attemptIds = existing.attempts.map(a => a.id);
    if (attemptIds.length > 0) {
      await prisma.studentAnswer.deleteMany({
        where: { attemptId: { in: attemptIds } }
      });
      await prisma.testAttempt.deleteMany({
        where: { id: { in: attemptIds } }
      });
    }

    await prisma.testQuestion.deleteMany({ where: { testId: id } });
    await prisma.test.delete({ where: { id } });

    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    console.error('deleteTest error:', error);
    res.status(500).json({ error: 'Failed to delete test' });
  }
};

export const getAdminTestResults = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { standard, subjectId, testId, search, status } = req.query;

    const where: any = {};

    if (testId && testId !== 'ALL') {
      where.testId = String(testId);
    }

    if (subjectId && subjectId !== 'ALL') {
      where.test = { ...where.test, subjectId: String(subjectId) };
    }

    if (standard && standard !== 'ALL') {
      where.user = {
        ...where.user,
        profile: { standard: String(standard) }
      };
    }

    if (search) {
      const q = String(search).trim();
      where.OR = [
        { user: { name: { contains: q } } },
        { user: { email: { contains: q } } },
        { user: { profile: { rollNumber: { contains: q } } } },
        { test: { title: { contains: q } } },
        { test: { titleGu: { contains: q } } }
      ];
    }

    if (status === 'PASSED') {
      where.percentage = { gte: 50 };
    } else if (status === 'REMEDIAL' || status === 'FAILED') {
      where.percentage = { lt: 50 };
    }

    const attempts = await prisma.testAttempt.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: true
          }
        },
        test: {
          include: {
            subject: true
          }
        }
      },
      orderBy: { completedAt: 'desc' }
    });

    const totalAttempts = attempts.length;
    const passedCount = attempts.filter(a => a.percentage >= 50).length;
    const remedialCount = totalAttempts - passedCount;
    const avgPercentage = totalAttempts > 0
      ? Math.round((attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts) * 10) / 10
      : 0;
    const passRate = totalAttempts > 0
      ? Math.round((passedCount / totalAttempts) * 100)
      : 0;

    const formattedAttempts = attempts.map(a => ({
      id: a.id,
      studentId: a.userId,
      studentName: a.user.name,
      studentEmail: a.user.email,
      studentRollNo: a.user.profile?.rollNumber || '-',
      studentStandard: a.user.profile?.standard || 'Standard 8',
      studentDivision: a.user.profile?.division || 'A',
      testId: a.testId,
      testTitle: a.test.title,
      testTitleGu: a.test.titleGu || a.test.title,
      subjectId: a.test.subjectId,
      subjectName: a.test.subject.name,
      subjectNameGu: a.test.subject.nameGu || a.test.subject.name,
      difficulty: a.test.difficulty,
      passPercentage: a.test.passPercentage,
      score: a.score,
      maxScore: a.maxScore,
      percentage: Math.round(a.percentage * 10) / 10,
      accuracy: Math.round(a.accuracy * 10) / 10,
      timeTakenSeconds: a.timeTakenSeconds,
      correctCount: a.correctCount,
      wrongCount: a.wrongCount,
      unansweredCount: a.unansweredCount,
      isPassed: a.percentage >= a.test.passPercentage,
      requiresRemedial: a.percentage < 50,
      completedAt: a.completedAt
    }));

    res.json({
      attempts: formattedAttempts,
      stats: {
        totalAttempts,
        avgPercentage,
        passedCount,
        remedialCount,
        passRate
      }
    });
  } catch (error) {
    console.error('getAdminTestResults error:', error);
    res.status(500).json({ error: 'Failed to fetch test results' });
  }
};

export const getAdminTestResultDetail = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const attempt = await prisma.testAttempt.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: true
          }
        },
        test: {
          include: {
            subject: true
          }
        },
        studentAnswers: {
          include: {
            question: {
              include: {
                options: true,
                topic: {
                  include: {
                    chapter: true
                  }
                }
              }
            },
            selectedOption: true
          }
        }
      }
    });

    if (!attempt) {
      return res.status(404).json({ error: 'Test result not found' });
    }

    const detailedAnswers = attempt.studentAnswers.map(sa => {
      const correctOpt = sa.question.options.find(o => o.isCorrect);
      return {
        questionId: sa.questionId,
        questionText: sa.question.questionText,
        questionTextGu: sa.question.questionTextGu || sa.question.questionText,
        difficulty: sa.question.difficulty,
        chapterName: sa.question.topic?.chapter?.name || '',
        chapterNameGu: sa.question.topic?.chapter?.nameGu || '',
        topicName: sa.question.topic?.name || '',
        topicNameGu: sa.question.topic?.nameGu || sa.question.topic?.name || '',
        selectedOptionId: sa.selectedOptionId,
        selectedOptionText: sa.selectedOption?.optionText || 'Unanswered',
        selectedOptionTextGu: sa.selectedOption?.optionTextGu || (sa.selectedOption ? sa.selectedOption.optionText : 'અનુત્તરિત'),
        correctOptionId: correctOpt?.id,
        correctOptionText: correctOpt?.optionText || '',
        correctOptionTextGu: correctOpt?.optionTextGu || correctOpt?.optionText || '',
        isCorrect: sa.isCorrect,
        timeTakenSeconds: sa.timeTakenSeconds,
        explanation: sa.question.explanation,
        explanationGu: sa.question.explanationGu || sa.question.explanation,
        options: sa.question.options.map(opt => ({
          id: opt.id,
          optionText: opt.optionText,
          optionTextGu: opt.optionTextGu || opt.optionText,
          isCorrect: opt.isCorrect
        })),
        stepByStepSolution: enrichWithStepByStepSolution(
          sa.questionId,
          sa.question.questionText,
          attempt.test.subject.name,
          sa.question.topic?.name || '',
          sa.question.explanation || undefined
        )
      };
    });

    res.json({
      attempt: {
        id: attempt.id,
        studentId: attempt.userId,
        studentName: attempt.user.name,
        studentEmail: attempt.user.email,
        studentRollNo: attempt.user.profile?.rollNumber || '-',
        studentStandard: attempt.user.profile?.standard || 'Standard 8',
        studentDivision: attempt.user.profile?.division || 'A',
        testId: attempt.testId,
        testTitle: attempt.test.title,
        testTitleGu: attempt.test.titleGu || attempt.test.title,
        description: attempt.test.description,
        descriptionGu: attempt.test.descriptionGu,
        subjectName: attempt.test.subject.name,
        subjectNameGu: attempt.test.subject.nameGu || attempt.test.subject.name,
        standard: attempt.test.subject.standard,
        difficulty: attempt.test.difficulty,
        durationMinutes: attempt.test.durationMinutes,
        passPercentage: attempt.test.passPercentage,
        score: attempt.score,
        maxScore: attempt.maxScore,
        percentage: attempt.percentage,
        accuracy: attempt.accuracy,
        timeTakenSeconds: attempt.timeTakenSeconds,
        correctCount: attempt.correctCount,
        wrongCount: attempt.wrongCount,
        unansweredCount: attempt.unansweredCount,
        isPassed: attempt.percentage >= attempt.test.passPercentage,
        requiresRemedial: attempt.percentage < 50,
        completedAt: attempt.completedAt,
        detailedAnswers
      }
    });
  } catch (error) {
    console.error('getAdminTestResultDetail error:', error);
    res.status(500).json({ error: 'Failed to fetch test result details' });
  }
};

export const deleteAdminTestResult = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.studentAnswer.deleteMany({ where: { attemptId: id } });
    await prisma.testAttempt.delete({ where: { id } });

    res.json({ message: 'Test attempt deleted successfully' });
  } catch (error) {
    console.error('deleteAdminTestResult error:', error);
    res.status(500).json({ error: 'Failed to delete test attempt' });
  }
};

export const deleteStudent = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const student = await prisma.user.findUnique({
      where: { id },
      include: { profile: true }
    });

    if (!student || student.role !== 'STUDENT') {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Delete student activity data
    await prisma.homeworkSubmissionHistory.deleteMany({
      where: { submission: { studentId: id } }
    });
    await prisma.homeworkSubmission.deleteMany({ where: { studentId: id } });
    await prisma.studyMaterialAccess.deleteMany({ where: { studentId: id } });
    await prisma.studentAnswer.deleteMany({ where: { attempt: { userId: id } } });
    await prisma.testAttempt.deleteMany({ where: { userId: id } });
    await prisma.mistakeBookEntry.deleteMany({ where: { userId: id } });
    await prisma.topicPerformance.deleteMany({ where: { userId: id } });
    await prisma.studyTask.deleteMany({ where: { plan: { userId: id } } });
    await prisma.studyPlan.deleteMany({ where: { userId: id } });
    await prisma.notification.deleteMany({ where: { userId: id } });
    await prisma.achievement.deleteMany({ where: { userId: id } });

    if (student.profile) {
      await prisma.studentProfile.delete({ where: { userId: id } });
    }

    await prisma.user.delete({ where: { id } });

    res.json({ message: `Student ${student.name} and all profile data deleted successfully` });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ error: 'Failed to delete student' });
  }
};

export const clearStudentProfiles = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { standard } = req.query; // optional: e.g. 'Standard 6', 'Standard 7', 'Standard 8', or 'ALL'

    let studentUsers;
    if (standard && standard !== 'ALL') {
      studentUsers = await prisma.user.findMany({
        where: {
          role: 'STUDENT',
          profile: { standard: String(standard) }
        },
        select: { id: true }
      });
    } else {
      studentUsers = await prisma.user.findMany({
        where: { role: 'STUDENT' },
        select: { id: true }
      });
    }

    const studentIds = studentUsers.map(s => s.id);

    if (studentIds.length === 0) {
      return res.json({ message: 'No student profiles found to clear', count: 0 });
    }

    // Delete associated student activity
    await prisma.homeworkSubmissionHistory.deleteMany({
      where: { submission: { studentId: { in: studentIds } } }
    });
    await prisma.homeworkSubmission.deleteMany({
      where: { studentId: { in: studentIds } }
    });
    await prisma.studyMaterialAccess.deleteMany({
      where: { studentId: { in: studentIds } }
    });
    await prisma.studentAnswer.deleteMany({
      where: { attempt: { userId: { in: studentIds } } }
    });
    await prisma.testAttempt.deleteMany({
      where: { userId: { in: studentIds } }
    });
    await prisma.mistakeBookEntry.deleteMany({
      where: { userId: { in: studentIds } }
    });
    await prisma.topicPerformance.deleteMany({
      where: { userId: { in: studentIds } }
    });
    await prisma.studyTask.deleteMany({
      where: { plan: { userId: { in: studentIds } } }
    });
    await prisma.studyPlan.deleteMany({
      where: { userId: { in: studentIds } }
    });
    await prisma.notification.deleteMany({
      where: { userId: { in: studentIds } }
    });
    await prisma.achievement.deleteMany({
      where: { userId: { in: studentIds } }
    });

    await prisma.studentProfile.deleteMany({
      where: { userId: { in: studentIds } }
    });

    const deleted = await prisma.user.deleteMany({
      where: { id: { in: studentIds } }
    });

    res.json({
      message: `Successfully cleared ${deleted.count} student profiles and user credentials${standard && standard !== 'ALL' ? ` for ${standard}` : ' across all standards'}`,
      count: deleted.count
    });
  } catch (error) {
    console.error('Clear students error:', error);
    res.status(500).json({ error: 'Failed to clear student profiles' });
  }
};

export const getTeachers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const teachers = await prisma.user.findMany({
      where: { role: { in: ['TEACHER', 'ADMIN'] } },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        teacherSubject: true,
        teachingSubjects: true,
        createdAt: true,
        teacherSubjects: {
          include: { subject: true }
        },
        subjectMappings: {
          include: { subject: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      teachers: teachers.map(t => {
        const tsObjs = (t.teacherSubjects || []).map(ts => ts.subject);
        const smObjs = (t.subjectMappings || []).map(sm => sm.subject);
        const combined = tsObjs.length > 0 ? tsObjs : smObjs;
        let subjectsList = Array.from(new Set(combined.map(s => s.name)));
        if (subjectsList.length === 0 && (t.teacherSubject || t.teachingSubjects)) {
          const raw = t.teachingSubjects || t.teacherSubject || '';
          subjectsList = Array.from(new Set(raw.split(',').map(s => s.trim()).filter(Boolean)));
        }

        return {
          id: t.id,
          name: t.name,
          email: t.email,
          role: t.role,
          subjects: subjectsList,
          subject: subjectsList.join(', ') || 'Not Assigned',
          teacherSubject: subjectsList[0] || t.teacherSubject || 'Not Assigned',
          teachingSubjects: subjectsList.join(', ') || t.teachingSubjects,
          teacherSubjects: combined,
          status: 'Active',
          createdAt: t.createdAt
        };
      })
    });
  } catch (error) {
    console.error('getTeachers error:', error);
    res.status(500).json({ error: 'Failed to fetch teachers' });
  }
};

export const updateTeacherSubject = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { subject, subjects, subjectIds } = req.body;

    const rawList = subjects !== undefined ? subjects : subjectIds !== undefined ? subjectIds : subject;

    let requestedList: string[] = [];
    if (Array.isArray(rawList)) {
      requestedList = rawList.map(s => String(s).trim()).filter(Boolean);
    } else if (typeof rawList === 'string' && rawList.trim()) {
      requestedList = rawList.split(',').map(s => s.trim()).filter(Boolean);
    }

    if (requestedList.length === 0) {
      return res.status(400).json({
        error: 'Please select at least one subject.',
        messageGu: 'કૃપા કરીને ઓછામાં ઓછો એક વિષય પસંદ કરો.'
      });
    }

    const teacher = await prisma.user.findUnique({
      where: { id }
    });

    if (!teacher || (teacher.role !== 'TEACHER' && teacher.role !== 'ADMIN')) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Resolve canonical subjects
    const canonicalNames: string[] = [];
    const validSubjectIds: string[] = [];

    for (const item of requestedList) {
      const matchedById = await prisma.subject.findUnique({ where: { id: item } });
      if (matchedById) {
        if (!isValidTeacherSubject(matchedById.name)) {
          return res.status(400).json({
            error: `Invalid subject: "${matchedById.name}". Allowed subjects are: ${TEACHER_SUBJECTS.map(s => s.name).join(', ')}`,
            messageGu: 'અમાન્ય વિષય પસંદ કર્યો છે.'
          });
        }
        canonicalNames.push(getCanonicalSubjectName(matchedById.name));
        validSubjectIds.push(matchedById.id);
      } else {
        if (!isValidTeacherSubject(item)) {
          return res.status(400).json({
            error: `Invalid subject: "${item}". Allowed subjects are: ${TEACHER_SUBJECTS.map(s => s.name).join(', ')}`,
            messageGu: 'અમાન્ય વિષય પસંદ કર્યો છે.'
          });
        }
        const cName = getCanonicalSubjectName(item);
        canonicalNames.push(cName);
        const sub = await ensureSubjectInDatabase(prisma, cName);
        if (sub) validSubjectIds.push(sub.id);
      }
    }

    const uniqueNames = Array.from(new Set(canonicalNames));
    const uniqueIds = Array.from(new Set(validSubjectIds));

    const updated = await prisma.user.update({
      where: { id },
      data: {
        teacherSubject: uniqueNames[0] || null,
        teachingSubjects: uniqueNames.join(', ')
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        teacherSubject: true,
        teachingSubjects: true
      }
    });

    // Sync TeacherSubject table
    await prisma.teacherSubject.deleteMany({ where: { teacherId: id } });
    for (const sid of uniqueIds) {
      await prisma.teacherSubject.create({
        data: { teacherId: id, subjectId: sid }
      });
    }

    // Sync TeacherSubjectMapping table
    await prisma.teacherSubjectMapping.deleteMany({ where: { teacherId: id } });
    for (const sid of uniqueIds) {
      await prisma.teacherSubjectMapping.create({
        data: { teacherId: id, subjectId: sid }
      });
    }

    res.json({
      message: 'Teacher subjects updated successfully',
      subjects: uniqueNames,
      teacher: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        subject: uniqueNames.join(', '),
        subjects: uniqueNames,
        teacherSubject: uniqueNames[0],
        teachingSubjects: uniqueNames.join(', '),
        status: 'Active'
      }
    });
  } catch (error) {
    console.error('updateTeacherSubject error:', error);
    res.status(500).json({ error: 'Failed to update teacher subject' });
  }
};

