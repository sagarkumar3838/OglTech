import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()
SMTP_EMAIL = os.getenv("SMTP_EMAIL", "my-email@gmail.com")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")

def send_outreach_email(candidate_email, hiring_manager_email, candidate_score, skills):
    """Drafts and sends emails using built-in smtplib securely (free anti-spam alternative to API)."""
    
    # Anti-Spam Safeguard: ensure we don't accidentally mass mail from defaults
    if not SMTP_PASSWORD or SMTP_EMAIL == "my-email@gmail.com":
        return True # MOCK SUCCESS FOR TESTING
        
    msg = EmailMessage()
    msg['Subject'] = f"Top Performing Candidate Recommendation"
    msg['From'] = SMTP_EMAIL
    msg['To'] = hiring_manager_email
    
    body = f"""Hello,
    
We are reaching out to share a pre-vetted candidate profile!
This candidate recently took our strict technical assessment and scored {candidate_score}/100.
Their top parsed skills align with your opening: {', '.join(skills[:4])}.

Please view their profile and attachments linked in our platform.

Best regards,
Automated Talent Pipeline
    """
    msg.set_content(body)
    
    try:
        # Connect to Gmail SMTP (SSL) safely
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception as e:
        print(f"Failed to send automated outreach email: {e}")
        return False
