import pytest
import asyncio
from agents.mcq_generator import MCQGenerator
from agents.cri_calculator import CRICalculator
from agents.resume_analyzer import ResumeAnalyzer

@pytest.mark.asyncio
async def test_mcq_generator_format():
    """
    Verifies that the MCQ generator returns a JSON array of 5 questions.
    """
    gen = MCQGenerator()
    questions = await gen.generate_questions("Frontend", "React", count=5)
    
    assert isinstance(questions, list)
    assert len(questions) == 5
    assert "question_text" in questions[0]
    assert "option_a" in questions[0]
    assert "correct_answer" in questions[0]

@pytest.mark.asyncio
async def test_cri_calculation_logic():
    """
    Verifies that the CRI calculation follows the (MCQ*W1 + CODING*W2 + SCENARIO*W3) formula.
    """
    calc = CRICalculator()
    # Mocking config for exactness
    calc.get_active_config = lambda: {
        "mcq_weight": 0.33,
        "coding_weight": 0.34,
        "scenario_weight": 0.33,
        "mf_factor": 1.0,
        "balance_factor": 1.0
    }
    
    score = await calc.calculate(mcq_score=100, coding_score=100, scenario_score=100)
    assert score == 100.0
    
    score_mid = await calc.calculate(mcq_score=50, coding_score=50, scenario_score=50)
    assert score_mid == 50.0

@pytest.mark.asyncio
async def test_resume_analysis_score_range():
    """
    Verifies that the resume analyzer returns an ATS score within 0–100.
    """
    analyzer = ResumeAnalyzer()
    resume_text = "Junior React Developer with 2 years experience in JavaScript and CSS."
    analysis = await analyzer.analyze(resume_text, "Frontend Engineer")
    
    assert "ats_score" in analysis
    assert 0 <= analysis["ats_score"] <= 100
    assert isinstance(analysis["skills_extracted"], list)
