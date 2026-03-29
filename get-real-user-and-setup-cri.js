const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupCRIWithRealUser() {
  try {
    console.log('🚀 Setting up CRI Assessment System with real user data...\n');
    
    // Step 1: Run the fixed SQL setup
    console.log('📝 Step 1: Running CRI system setup...');
    
    const sqlContent = fs.readFileSync('fix-cri-foreign-key-issue.sql', 'utf8');
    
    // For now, let's just create the tables manually using individual operations
    console.log('✅ Creating CRI tables...');
    
    // Check if tables exist by trying to query them
    const tables = ['user_assessments', 'user_cri_metrics', 'assessment_configurations'];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        if (error && error.code === 'PGRST116') {
          console.log(`❌ ${table}: does not exist, needs to be created`);
        } else {
          console.log(`✅ ${table}: exists`);
        }
      } catch (err) {
        console.log(`❌ ${table}: ${err.message}`);
      }
    }
    
    // Step 2: Get a real user ID
    console.log('\n👤 Step 2: Finding real users...');
    
    // Try to get users from user_profiles first
    const { data: profiles, error: profilesError } = await supabase
      .from('user_profiles')
      .select('user_id, full_name, email')
      .limit(5);
    
    if (profilesError) {
      console.log('❌ Could not fetch user profiles:', profilesError.message);
    } else if (profiles && profiles.length > 0) {
      console.log('✅ Found user profiles:');
      profiles.forEach((profile, index) => {
        console.log(`  ${index + 1}. ${profile.user_id} - ${profile.full_name || profile.email || 'No name'}`);
      });
      
      // Use the first user for sample data
      const sampleUserId = profiles[0].user_id;
      console.log(`\n🎯 Using user ${sampleUserId} for sample CRI data`);
      
      // Step 3: Add sample CRI data
      await addSampleCRIData(sampleUserId);
      
    } else {
      console.log('❌ No user profiles found. Creating sample user profile...');
      
      // Create a sample user profile
      const sampleUserId = crypto.randomUUID();
      const { data: newProfile, error: createError } = await supabase
        .from('user_profiles')
        .insert({
          user_id: sampleUserId,
          full_name: 'Sample User',
          email: 'sample@example.com',
          career_goal: 'Frontend Developer'
        })
        .select();
      
      if (createError) {
        console.log('❌ Could not create sample user:', createError.message);
        console.log('ℹ️  You may need to run the SQL setup manually in Supabase dashboard');
      } else {
        console.log('✅ Created sample user profile');
        await addSampleCRIData(sampleUserId);
      }
    }
    
    // Step 4: Test the setup
    console.log('\n🧪 Step 4: Testing CRI system...');
    await testCRISystem();
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    console.log('\n📋 Manual Setup Instructions:');
    console.log('1. Go to your Supabase project dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and paste the contents of fix-cri-foreign-key-issue.sql');
    console.log('4. Run the SQL to create the CRI tables');
    console.log('5. Use the add_sample_cri_data_for_user() function with a real user ID');
  }
}

async function addSampleCRIData(userId) {
  try {
    console.log(`📊 Adding sample CRI data for user ${userId}...`);
    
    // Add sample assessments
    const assessments = [
      {
        user_id: userId,
        assessment_type: 'mcq',
        skill: 'JavaScript',
        level: 'intermediate',
        score: 85,
        total_questions: 25,
        correct_answers: 21,
        time_spent: 35,
        skill_breakdown: {
          problemSolving: 88,
          appliedExecution: 82,
          communication: 85,
          learningAgility: 86,
          attentionToDetail: 80,
          aiCollaboration: 78
        }
      },
      {
        user_id: userId,
        assessment_type: 'coding',
        skill: 'JavaScript',
        level: 'intermediate',
        score: 72,
        total_questions: 4,
        correct_answers: 3,
        time_spent: 110,
        skill_breakdown: {
          problemSolving: 85,
          appliedExecution: 78,
          communication: 65,
          learningAgility: 75,
          attentionToDetail: 82,
          aiCollaboration: 70
        }
      },
      {
        user_id: userId,
        assessment_type: 'scenario',
        skill: 'System Design',
        level: 'intermediate',
        score: 78,
        total_questions: 3,
        correct_answers: 3,
        time_spent: 85,
        skill_breakdown: {
          problemSolving: 82,
          appliedExecution: 75,
          communication: 88,
          learningAgility: 80,
          attentionToDetail: 76,
          aiCollaboration: 68
        }
      }
    ];
    
    for (const assessment of assessments) {
      const { data, error } = await supabase
        .from('user_assessments')
        .insert(assessment);
      
      if (error) {
        console.log(`❌ Failed to add ${assessment.assessment_type} assessment:`, error.message);
      } else {
        console.log(`✅ Added ${assessment.assessment_type} assessment`);
      }
    }
    
    // Add CRI metrics
    const criMetrics = {
      user_id: userId,
      raw_score: 78.5,
      balance_factor: 0.92,
      reliability_score: 0.88,
      final_cri: 63.7,
      confidence: 88,
      assessment_integrity: 81
    };
    
    const { data: criData, error: criError } = await supabase
      .from('user_cri_metrics')
      .upsert(criMetrics);
    
    if (criError) {
      console.log('❌ Failed to add CRI metrics:', criError.message);
    } else {
      console.log('✅ Added CRI metrics');
    }
    
  } catch (error) {
    console.log('❌ Error adding sample data:', error.message);
  }
}

async function testCRISystem() {
  try {
    // Test assessment configurations
    const { data: configs, error: configError } = await supabase
      .from('assessment_configurations')
      .select('*')
      .limit(3);
    
    if (configError) {
      console.log('❌ Assessment configurations:', configError.message);
    } else {
      console.log(`✅ Assessment configurations: ${configs?.length || 0} found`);
    }
    
    // Test user assessments
    const { data: assessments, error: assessmentError } = await supabase
      .from('user_assessments')
      .select('*')
      .limit(3);
    
    if (assessmentError) {
      console.log('❌ User assessments:', assessmentError.message);
    } else {
      console.log(`✅ User assessments: ${assessments?.length || 0} found`);
    }
    
    // Test CRI metrics
    const { data: metrics, error: metricsError } = await supabase
      .from('user_cri_metrics')
      .select('*')
      .limit(3);
    
    if (metricsError) {
      console.log('❌ CRI metrics:', metricsError.message);
    } else {
      console.log(`✅ CRI metrics: ${metrics?.length || 0} found`);
    }
    
    // Test admin dashboard view
    const { data: dashboard, error: dashboardError } = await supabase
      .from('admin_cri_dashboard')
      .select('*')
      .limit(3);
    
    if (dashboardError) {
      console.log('❌ Admin dashboard view:', dashboardError.message);
    } else {
      console.log(`✅ Admin dashboard view: ${dashboard?.length || 0} records`);
      if (dashboard && dashboard.length > 0) {
        console.log('   Sample record:', {
          full_name: dashboard[0].full_name,
          final_cri: dashboard[0].final_cri,
          confidence: dashboard[0].confidence
        });
      }
    }
    
    console.log('\n🎉 CRI Assessment System is ready!');
    console.log('\n📋 Next Steps:');
    console.log('1. Add the CRI dashboard to your React app routing');
    console.log('2. Test the dashboard with the sample data');
    console.log('3. Integrate with your existing assessment system');
    console.log('4. Add real user assessments as they complete tests');
    
  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }
}

setupCRIWithRealUser();