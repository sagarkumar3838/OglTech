import streamlit as st
import pandas as pd
import time
from assessment import get_passed_candidates, check_test_score
from resume_parser import extract_skills_from_resume
from adzuna_client import search_jobs
from email_client import send_outreach_email

st.set_page_config(page_title="Talent Pipeline", page_icon="🚀", layout="wide")

st.title("Automated Talent Pipeline & Distribution")
st.markdown("Monitor passed candidates, parse resumes, source jobs from Adzuna, and manage outreach via SMTP.")

if "logs" not in st.session_state:
    st.session_state["logs"] = []

st.header("1. Assessment Monitoring")
candidates = get_passed_candidates()
st.write(f"Scanned {len(candidates)} candidates in database.")
st.dataframe(pd.DataFrame(candidates))

if st.button("Execute Automated Pipeline (Pass > 80%)", type="primary"):
    with st.spinner("Processing Pipeline..."):
        for cand in candidates:
            st.markdown("---")
            if not check_test_score(cand['test_score']):
                st.warning(f"🚫 {cand['name']} score ({cand['test_score']}%) failed threshold. Skipping.")
                continue
                
            st.success(f"✅ {cand['name']} passed assessment!")
            
            # Step 2: Parse
            skills = extract_skills_from_resume(cand['resume_path'])
            st.info(f"🧠 Extracted Skills: {', '.join(skills)}")
            time.sleep(1) # Visual delay for dashboard demo
            
            # Step 3: Adzuna Job Sourcing
            jobs = search_jobs(skills)
            if not jobs:
                st.error("No matching jobs found right now. Need broader skills.")
                continue
                
            # Simulate limiting to 1 best match to avoid spam
            best_job = jobs[0]
            st.write(f"🏢 Sourced best match from Adzuna: **{best_job.get('title')}** at {best_job.get('company', {}).get('display_name')}")
            
            # Step 4: Outreach
            hm_email = f"hiring@{best_job.get('company', {}).get('display_name', 'tech').replace(' ', '').lower()}.com"
            success = send_outreach_email(cand['email'], hm_email, cand['test_score'], skills)
            
            if success:
                st.success(f"📧 Outreach Email successfully drafted and sent to {hm_email}!")
                st.session_state["logs"].append({
                    "Candidate Name": cand['name'],
                    "Key Skills": ', '.join(skills[:3]),
                    "Company Sourced": best_job.get('company', {}).get('display_name'),
                    "Message Sent To": hm_email,
                    "Status": "Sent"
                })

st.header("2. Pipeline Tracking Dashboard")
if st.session_state["logs"]:
    st.dataframe(pd.DataFrame(st.session_state["logs"]))
    
    col1, col2, col3 = st.columns(3)
    col1.metric("Resumes Automatically Sent", len(st.session_state["logs"]))
    col2.metric("Pending Replies", len(st.session_state["logs"]))
    col3.metric("Interviews Landed", 0)
else:
    st.write("Awaiting pipeline execution.")
