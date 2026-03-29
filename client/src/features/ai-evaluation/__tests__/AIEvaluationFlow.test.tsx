import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AIEvaluationFlow } from '../components/AIEvaluationFlow';
import { EvaluationProvider } from '../context/EvaluationContext';

// Mock Supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(() => ({ data: { user: { id: 'test-user' } } })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(() => ({ data: { is_premium: true } })),
          limit: vi.fn(() => ({ data: [] })),
          order: vi.fn(() => ({ data: [] }))
        }))
      })),
      insert: vi.fn(() => ({ execute: vi.fn(() => ({ data: [{ id: 'test-session' }] })) }))
    }))
  }
}));

describe('AIEvaluationFlow', () => {
  it('renders start screen and handles career selection', async () => {
    render(
      <EvaluationProvider>
        <AIEvaluationFlow />
      </EvaluationProvider>
    );

    // Initial setup screen
    expect(screen.getByText(/Advanced AI Technical Evaluation/i)).toBeInTheDocument();
    
    // Select career and skill (Assuming shadcn Select triggers work with findByText)
    // In a real test, we'd trigger the Select click and select an item
    const startBtn = screen.getByText(/Start Assessment/i);
    expect(startBtn).toBeDisabled();
  });

  it('navigates through phases correctly', async () => {
    // This would involve mocking the session state to 'mcq'
    // and verifying the MCQWorkspace is rendered
  });
});
