import express from 'express';
import { aiEvaluationService } from '../services/aiEvaluationService';
import { authenticateUser } from '../middleware/auth';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateUser);

// Assessment Session Routes
router.post('/sessions', async (req, res) => {
  try {
    const { assessmentType, metadata } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!assessmentType || !['mcq', 'coding', 'scenario'].includes(assessmentType)) {
      return res.status(400).json({ error: 'Valid assessment type is required' });
    }

    const session = await aiEvaluationService.createAssessmentSession(
      userId,
      assessmentType,
      metadata || {}
    );

    res.status(201).json({ session });
  } catch (error) {
    console.error('Error creating assessment session:', error);
    res.status(500).json({ error: 'Failed to create assessment session' });
  }
});

router.get('/sessions/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await aiEvaluationService.getAssessmentSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Verify user owns this session
    if (session.user_id !== req.user?.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ session });
  } catch (error) {
    console.error('Error fetching assessment session:', error);
    res.status(500).json({ error: 'Failed to fetch assessment session' });
  }
});

router.patch('/sessions/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const updates = req.body;

    // Get session to verify ownership
    const session = await aiEvaluationService.getAssessmentSession(sessionId);
    if (!session || session.user_id !== req.user?.id) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const updatedSession = await aiEvaluationService.updateAssessmentSession(sessionId, updates);
    res.json({ session: updatedSession });
  } catch (error) {
    console.error('Error updating assessment session:', error);
    res.status(500).json({ error: 'Failed to update assessment session' });
  }
});

router.post('/sessions/:sessionId/complete', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Get session to verify ownership
    const session = await aiEvaluationService.getAssessmentSession(sessionId);
    if (!session || session.user_id !== userId) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Complete the session
    const completedSession = await aiEvaluationService.completeAssessmentSession(sessionId);

    // Calculate and store results
    const results = await aiEvaluationService.calculateAndStoreResults(
      sessionId,
      userId,
      session.assessment_type
    );

    res.json({ session: completedSession, results });
  } catch (error) {
    console.error('Error completing assessment session:', error);
    res.status(500).json({ error: 'Failed to complete assessment session' });
  }
});

// MCQ Routes
router.get('/mcq/questions', async (req, res) => {
  try {
    const { difficulty, category, limit } = req.query;
    
    const questions = await aiEvaluationService.getMCQQuestions(
      difficulty as 'easy' | 'medium' | 'hard' | undefined,
      category as string | undefined,
      limit ? parseInt(limit as string) : 10
    );

    res.json({ questions });
  } catch (error) {
    console.error('Error fetching MCQ questions:', error);
    res.status(500).json({ error: 'Failed to fetch MCQ questions' });
  }
});

router.post('/mcq/responses', async (req, res) => {
  try {
    const { sessionId, questionId, selectedAnswer, responseTimeMs } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!sessionId || !questionId || !selectedAnswer) {
      return res.status(400).json({ error: 'Session ID, question ID, and selected answer are required' });
    }

    if (!['A', 'B', 'C', 'D'].includes(selectedAnswer)) {
      return res.status(400).json({ error: 'Selected answer must be A, B, C, or D' });
    }

    const isCorrect = await aiEvaluationService.submitMCQResponse(
      sessionId,
      questionId,
      userId,
      selectedAnswer,
      responseTimeMs
    );

    res.json({ isCorrect });
  } catch (error) {
    console.error('Error submitting MCQ response:', error);
    res.status(500).json({ error: 'Failed to submit MCQ response' });
  }
});

// Coding Problem Routes
router.get('/coding/problems', async (req, res) => {
  try {
    const { difficulty, language, limit } = req.query;
    
    const problems = await aiEvaluationService.getCodingProblems(
      difficulty as 'easy' | 'medium' | 'hard' | undefined,
      language as string | undefined,
      limit ? parseInt(limit as string) : 5
    );

    res.json({ problems });
  } catch (error) {
    console.error('Error fetching coding problems:', error);
    res.status(500).json({ error: 'Failed to fetch coding problems' });
  }
});

router.post('/coding/submissions', async (req, res) => {
  try {
    const { sessionId, problemId, submittedCode, language } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!sessionId || !problemId || !submittedCode || !language) {
      return res.status(400).json({ error: 'Session ID, problem ID, submitted code, and language are required' });
    }

    const submissionId = await aiEvaluationService.submitCodeSolution(
      sessionId,
      problemId,
      userId,
      submittedCode,
      language
    );

    res.status(201).json({ submissionId });
  } catch (error) {
    console.error('Error submitting code solution:', error);
    res.status(500).json({ error: 'Failed to submit code solution' });
  }
});

// Scenario Assessment Routes
router.get('/scenarios', async (req, res) => {
  try {
    const { difficulty, category, limit } = req.query;
    
    const scenarios = await aiEvaluationService.getScenarioAssessments(
      difficulty as 'easy' | 'medium' | 'hard' | undefined,
      category as string | undefined,
      limit ? parseInt(limit as string) : 3
    );

    res.json({ scenarios });
  } catch (error) {
    console.error('Error fetching scenario assessments:', error);
    res.status(500).json({ error: 'Failed to fetch scenario assessments' });
  }
});

router.post('/scenarios/responses', async (req, res) => {
  try {
    const { sessionId, scenarioId, responseText } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!sessionId || !scenarioId || !responseText) {
      return res.status(400).json({ error: 'Session ID, scenario ID, and response text are required' });
    }

    const responseId = await aiEvaluationService.submitScenarioResponse(
      sessionId,
      scenarioId,
      userId,
      responseText
    );

    res.status(201).json({ responseId });
  } catch (error) {
    console.error('Error submitting scenario response:', error);
    res.status(500).json({ error: 'Failed to submit scenario response' });
  }
});

// Security and Monitoring Routes
router.post('/security/warnings', async (req, res) => {
  try {
    const { sessionId, violationType, severity, evidence, description } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!violationType || !severity) {
      return res.status(400).json({ error: 'Violation type and severity are required' });
    }

    if (!['low', 'medium', 'high', 'critical'].includes(severity)) {
      return res.status(400).json({ error: 'Severity must be low, medium, high, or critical' });
    }

    await aiEvaluationService.logSecurityWarning(
      userId,
      sessionId || null,
      violationType,
      severity,
      evidence || {},
      description
    );

    res.status(201).json({ message: 'Security warning logged successfully' });
  } catch (error) {
    console.error('Error logging security warning:', error);
    res.status(500).json({ error: 'Failed to log security warning' });
  }
});

// Access Control Routes
router.get('/access', async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const access = await aiEvaluationService.getUserAccess(userId);
    res.json({ access });
  } catch (error) {
    console.error('Error fetching user access:', error);
    res.status(500).json({ error: 'Failed to fetch user access' });
  }
});

router.put('/access', async (req, res) => {
  try {
    const { accessLevel, hasPremiumAccess, expiresAt, featuresEnabled } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!accessLevel || !['basic', 'premium', 'enterprise'].includes(accessLevel)) {
      return res.status(400).json({ error: 'Valid access level is required' });
    }

    await aiEvaluationService.updateUserAccess(
      userId,
      accessLevel,
      hasPremiumAccess || false,
      expiresAt,
      featuresEnabled || {}
    );

    res.json({ message: 'User access updated successfully' });
  } catch (error) {
    console.error('Error updating user access:', error);
    res.status(500).json({ error: 'Failed to update user access' });
  }
});

export default router;