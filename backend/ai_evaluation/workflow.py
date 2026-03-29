from typing import TypedDict, List, Dict, Any
from langgraph.graph import StateGraph, END
from .agents.mcq_generator import MCQGenerator
from .agents.coding_generator import CodingGenerator
from .agents.scenario_generator import ScenarioGenerator
from .agents.cri_calculator import CRICalculator
from .agents.evaluation_orchestrator import EvaluationOrchestrator

class AssessmentState(TypedDict):
    """
    Represents the state of a single technical assessment session.
    """
    user_id: str
    session_id: str
    career: str
    skill: str
    phase: str  # mcq, coding, scenario, completed
    mcq_results: Dict[str, Any]
    coding_results: Dict[str, Any]
    scenario_results: Dict[str, Any]
    final_cri: float
    feedback: str

def start_assessment_node(state: AssessmentState):
    """
    Initializes the session and prepares for MCQ phase.
    """
    print(f"🚀 Starting assessment for User: {state['user_id']}")
    return {**state, "phase": "mcq"}

async def mcq_scoring_node(state: AssessmentState):
    """
    Analyzes MCQ responses and computes the sub-score.
    """
    orchestrator = EvaluationOrchestrator()
    score = await orchestrator.score_mcqs(state["mcq_results"].get("responses", []))
    
    print(f"✅ MCQ Score: {score}")
    return {**state, "mcq_results": {**state["mcq_results"], "score": score}, "phase": "coding"}

async def coding_scoring_node(state: AssessmentState):
    """
    Aggregates coding results from Judge0 (mocked here).
    """
    orchestrator = EvaluationOrchestrator()
    score = await orchestrator.score_code(state["coding_results"].get("submissions", []))
    
    print(f"✅ Coding Score: {score}")
    return {**state, "coding_results": {**state["coding_results"], "score": score}, "phase": "scenario"}

async def scenario_evaluation_node(state: AssessmentState):
    """
    Performs AI-driven qualitative evaluation for scenarios.
    """
    orchestrator = EvaluationOrchestrator()
    scenario_results = state["scenario_results"].get("responses", [])
    
    total_score = 0
    for res in scenario_results:
        eval_res = await orchestrator.score_scenario_ai(
            res["scenario_text"], 
            res["response_text"], 
            res["criteria"]
        )
        total_score += eval_res["final_score"]
        res["evaluation"] = eval_res
        
    avg_score = total_score / len(scenario_results) if scenario_results else 0
    
    print(f"✅ Scenario Score: {avg_score}")
    return {**state, "scenario_results": {**state["scenario_results"], "score": avg_score}, "phase": "final_scoring"}

async def finalize_cri_node(state: AssessmentState):
    """
    Calculates the final Cognitive Readiness Index and generates feedback.
    """
    calculator = CRICalculator()
    
    final_cri = await calculator.calculate(
        state["mcq_results"].get("score", 0),
        state["coding_results"].get("score", 0),
        state["scenario_results"].get("score", 0)
    )
    
    feedback = await calculator.generate_feedback({
        "mcq": state["mcq_results"].get("score", 0),
        "coding": state["coding_results"].get("score", 0),
        "scenario": state["scenario_results"].get("score", 0),
        "cri": final_cri
    })
    
    print(f"🏆 Final CRI Score: {final_cri}")
    return {**state, "final_cri": final_cri, "feedback": feedback, "phase": "completed"}

# Define the Graph
workflow = StateGraph(AssessmentState)

# Add Nodes
workflow.add_node("start", start_assessment_node)
workflow.add_node("score_mcq", mcq_scoring_node)
workflow.add_node("score_coding", coding_scoring_node)
workflow.add_node("score_scenario", scenario_evaluation_node)
workflow.add_node("finalize", finalize_cri_node)

# Define Edges
workflow.set_entry_point("start")
workflow.add_edge("start", "score_mcq")
workflow.add_edge("score_mcq", "score_coding")
workflow.add_edge("score_coding", "score_scenario")
workflow.add_edge("score_scenario", "finalize")
workflow.add_edge("finalize", END)

# Compile the workflow
app = workflow.compile()
