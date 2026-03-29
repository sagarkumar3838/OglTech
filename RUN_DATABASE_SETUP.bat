@echo off
echo ============================================================================
echo RUNNING DATABASE SETUP - Creating Missing CRI Tables
echo ============================================================================
echo.
echo This script will create the missing database tables for the CRI system.
echo Make sure you have access to your Supabase database.
echo.
echo Tables to be created:
echo - admin_profiles
echo - cri_config  
echo - cri_calculations (THE MISSING ONE)
echo - cri_dimension_scores
echo.
echo Views to be created:
echo - admin_dashboard_stats
echo - admin_user_performance_updated
echo.
echo Functions to be created:
echo - is_admin()
echo - get_admin_role()
echo.
pause
echo.
echo ============================================================================
echo INSTRUCTIONS:
echo ============================================================================
echo 1. Open your Supabase dashboard
echo 2. Go to SQL Editor
echo 3. Copy and paste the contents of CREATE_MISSING_TABLES_SAFE.sql
echo 4. Run the SQL script
echo 5. Verify the tables were created successfully
echo.
echo The script is designed to be safe - it will only create missing tables
echo and will not overwrite existing data.
echo.
echo After running the SQL script, your CRI workflow system will be fully functional!
echo.
pause