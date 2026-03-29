def check_test_score(score: float, threshold: float = 80.0) -> bool:
    """Evaluates the user's test score and triggers workflow if passing."""
    return score >= threshold

def get_passed_candidates():
    # Mock candidate data that would normally come from the database
    return [
        {
            "id": "1",
            "name": "Jane Doe",
            "email": "jane.doe@example.com",
            "test_score": 92.5,
            "resume_path": "mock_resume.pdf"
        },
        {
            "id": "2",
            "name": "John Smith",
            "email": "john.smith@example.com",
            "test_score": 75.0, # Will not pass the default 80% threshold
            "resume_path": "mock_resume.pdf"
        }
    ]
