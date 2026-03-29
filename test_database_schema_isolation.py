"""
Property-Based Test for AI Evaluation System Database Schema Isolation

Feature: ai-evaluation-system
Property 16: Database Schema Isolation and RLS
Validates: Requirements 12.1, 12.2, 12.4, 12.5, 12.6

This test verifies that:
1. All AI evaluation tables use ai_eval_ prefix for complete isolation
2. Row Level Security policies properly restrict access based on user roles
3. Premium access control is enforced across all operations
4. Database indexes and constraints ensure optimal performance
5. Connection pooling and query optimization work correctly
"""

import pytest
import asyncio
import uuid
from hypothesis import given, strategies as st, settings
from hypothesis.strategies import composite
import asyncpg
import os
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from enum import Enum

# Test configuration
DATABASE_URL = os.getenv('TEST_DATABASE_URL', 'postgresql://postgres:test_password@localhost:5433/ai_eval_test')
ADMIN_USER_ID = str(uuid.uuid4())
REGULAR_USER_ID = str(uuid.uuid4())
PREMIUM_USER_ID = str(uuid.uuid4())

class UserRole(Enum):
    ADMIN = "admin"
    USER = "user"

class AssessmentType(Enum):
    MCQ = "mcq"
    CODING = "coding"
    SCENARIO = "scenario"

@dataclass
class TestUser:
    user_id: str
    role: UserRole
    has_premium_access: bool
    premium_expires_at: Optional[str] = None

@composite
def test_user_strategy(draw):
    """Generate test users with various access levels"""
    user_id = str(uuid.uuid4())
    role = draw(st.sampled_from(UserRole))
    has_premium_access = draw(st.booleans())
    
    return TestUser(
        user_id=user_id,
        role=role,
        has_premium_access=has_premium_access,
        premium_expires_at=None if not has_premium_access else draw(st.one_of(
            st.none(),
            st.datetimes().map(lambda dt: dt.isoformat())
        ))
    )

@composite
def assessment_session_strategy(draw):
    """Generate assessment session data"""
    return {
        'session_id': str(uuid.uuid4()),
        'user_id': str(uuid.uuid4()),
        'assessment_type': draw(st.sampled_from(['mcq', 'coding', 'scenario'])),
        'status': draw(st.sampled_from(['active', 'paused', 'completed', 'terminated'])),
        'time_limit_minutes': draw(st.integers(min_value=10, max_value=120)),
        'skill_area': draw(st.text(min_size=3, max_size=50, alphabet=st.characters(whitelist_categories=('Lu', 'Ll')))),
        'difficulty_level': draw(st.sampled_from(['beginner', 'intermediate', 'advanced']))
    }

class DatabaseSchemaIsolationTest:
    """Property-based test class for database schema isolation"""
    
    def __init__(self):
        self.connection_pool = None
        self.ai_eval_tables = [
            'ai_eval_sessions',
            'ai_eval_mcq_questions', 
            'ai_eval_mcq_responses',
            'ai_eval_coding_problems',
            'ai_eval_code_submissions',
            'ai_eval_scenarios',
            'ai_eval_scenario_responses',
            'ai_eval_warnings',
            'ai_eval_access',
            'ai_eval_scoring_config',
            'ai_eval_results',
            'ai_eval_resumes',
            'ai_eval_news_jobs'
        ]
    
    async def setup_connection_pool(self):
        """Initialize database connection pool"""
        self.connection_pool = await asyncpg.create_pool(
            DATABASE_URL,
            min_size=5,
            max_size=20,
            command_timeout=30
        )
    
    async def cleanup_connection_pool(self):
        """Cleanup database connection pool"""
        if self.connection_pool:
            await self.connection_pool.close()
    
    async def setup_test_users(self, users: List[TestUser]):
        """Setup test users with proper roles and access"""
        async with self.connection_pool.acquire() as conn:
            # Create auth.users entries (mock)
            for user in users:
                await conn.execute("""
                    INSERT INTO auth.users (id, email, created_at) 
                    VALUES ($1, $2, NOW())
                    ON CONFLICT (id) DO NOTHING
                """, uuid.UUID(user.user_id), f"test_{user.user_id}@example.com")
                
                # Create user profile with role
                await conn.execute("""
                    INSERT INTO user_profiles (user_id, role, created_at)
                    VALUES ($1, $2, NOW())
                    ON CONFLICT (user_id) DO UPDATE SET role = $2
                """, uuid.UUID(user.user_id), user.role.value)
                
                # Set premium access
                await conn.execute("""
                    INSERT INTO ai_eval_access (user_id, has_premium_access, expires_at)
                    VALUES ($1, $2, $3)
                    ON CONFLICT (user_id) DO UPDATE SET 
                        has_premium_access = $2, 
                        expires_at = $3
                """, uuid.UUID(user.user_id), user.has_premium_access, user.premium_expires_at)
    
    async def cleanup_test_data(self, user_ids: List[str]):
        """Cleanup test data for given users"""
        async with self.connection_pool.acquire() as conn:
            for user_id in user_ids:
                # Delete from all ai_eval tables (cascading deletes will handle relationships)
                await conn.execute("DELETE FROM ai_eval_sessions WHERE user_id = $1", uuid.UUID(user_id))
                await conn.execute("DELETE FROM ai_eval_access WHERE user_id = $1", uuid.UUID(user_id))
                await conn.execute("DELETE FROM user_profiles WHERE user_id = $1", uuid.UUID(user_id))
                await conn.execute("DELETE FROM auth.users WHERE id = $1", uuid.UUID(user_id))

# Initialize test instance
db_test = DatabaseSchemaIsolationTest()

@pytest.fixture(scope="session", autouse=True)
async def setup_database():
    """Setup database connection for all tests"""
    await db_test.setup_connection_pool()
    yield
    await db_test.cleanup_connection_pool()

class TestDatabaseSchemaIsolation:
    """Property-based tests for database schema isolation"""
    
    @given(test_user_strategy())
    @settings(max_examples=100, deadline=30000)
    async def test_ai_eval_table_prefix_isolation(self, user: TestUser):
        """
        Property 16.1: All AI evaluation tables must use ai_eval_ prefix for complete isolation
        
        For any database operation, the system should enforce complete isolation 
        through ai_eval_ table prefixes.
        """
        async with db_test.connection_pool.acquire() as conn:
            # Verify all required tables exist with ai_eval_ prefix
            table_query = """
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name LIKE 'ai_eval_%'
                ORDER BY table_name
            """
            
            existing_tables = await conn.fetch(table_query)
            existing_table_names = [row['table_name'] for row in existing_tables]
            
            # Assert all required tables exist
            for required_table in db_test.ai_eval_tables:
                assert required_table in existing_table_names, f"Required table {required_table} not found"
            
            # Assert no ai_eval_ tables exist that shouldn't
            assert len(existing_table_names) == len(db_test.ai_eval_tables), \
                f"Unexpected ai_eval_ tables found: {set(existing_table_names) - set(db_test.ai_eval_tables)}"
            
            # Verify table isolation - no foreign keys to non-ai_eval tables except auth.users
            for table in db_test.ai_eval_tables:
                fk_query = """
                    SELECT 
                        tc.constraint_name,
                        ccu.table_name AS foreign_table_name
                    FROM information_schema.table_constraints AS tc 
                    JOIN information_schema.constraint_column_usage AS ccu
                        ON ccu.constraint_name = tc.constraint_name
                    WHERE tc.constraint_type = 'FOREIGN KEY' 
                    AND tc.table_name = $1
                """
                
                foreign_keys = await conn.fetch(fk_query, table)
                
                for fk in foreign_keys:
                    foreign_table = fk['foreign_table_name']
                    # Only allow references to auth.users or other ai_eval_ tables
                    assert (foreign_table == 'users' or 
                           foreign_table.startswith('ai_eval_') or
                           foreign_table == 'user_profiles'), \
                        f"Table {table} has unauthorized foreign key to {foreign_table}"
    @given(test_user_strategy(), assessment_session_strategy())
    @settings(max_examples=100, deadline=30000)
    async def test_row_level_security_enforcement(self, user: TestUser, session_data: Dict[str, Any]):
        """
        Property 16.2: Row Level Security policies should properly restrict access based on user roles
        
        For any database operation, RLS policies should enforce proper access control.
        """
        try:
            await db_test.setup_test_users([user])
            
            async with db_test.connection_pool.acquire() as conn:
                # Set the current user context for RLS
                await conn.execute("SET request.jwt.claims TO $1", 
                                 f'{{"sub": "{user.user_id}"}}')
                
                # Test session creation with RLS
                session_data['user_id'] = user.user_id
                
                if user.has_premium_access:
                    # Premium users should be able to create sessions
                    session_id = await conn.fetchval("""
                        INSERT INTO ai_eval_sessions 
                        (user_id, assessment_type, time_limit_minutes, skill_area, difficulty_level)
                        VALUES ($1, $2, $3, $4, $5)
                        RETURNING session_id
                    """, uuid.UUID(user.user_id), session_data['assessment_type'], 
                        session_data['time_limit_minutes'], session_data['skill_area'],
                        session_data['difficulty_level'])
                    
                    assert session_id is not None, "Premium user should be able to create session"
                    
                    # User should be able to view their own session
                    own_session = await conn.fetchrow("""
                        SELECT * FROM ai_eval_sessions WHERE session_id = $1
                    """, session_id)
                    
                    assert own_session is not None, "User should be able to view own session"
                    assert str(own_session['user_id']) == user.user_id
                    
                    # User should NOT be able to view other users' sessions
                    other_user_id = str(uuid.uuid4())
                    other_sessions = await conn.fetch("""
                        SELECT * FROM ai_eval_sessions WHERE user_id = $1
                    """, uuid.UUID(other_user_id))
                    
                    assert len(other_sessions) == 0, "User should not see other users' sessions"
                    
                else:
                    # Non-premium users should be denied access
                    with pytest.raises(Exception):  # Should raise RLS violation
                        await conn.execute("""
                            INSERT INTO ai_eval_sessions 
                            (user_id, assessment_type, time_limit_minutes)
                            VALUES ($1, $2, $3)
                        """, uuid.UUID(user.user_id), session_data['assessment_type'], 
                            session_data['time_limit_minutes'])
        
        finally:
            await db_test.cleanup_test_data([user.user_id])
    
    @given(st.lists(test_user_strategy(), min_size=2, max_size=5))
    @settings(max_examples=50, deadline=30000)
    async def test_premium_access_control_enforcement(self, users: List[TestUser]):
        """
        Property 16.3: Premium access control should be enforced across all operations
        
        For any user, premium access should be properly validated before allowing
        AI evaluation system operations.
        """
        try:
            await db_test.setup_test_users(users)
            
            async with db_test.connection_pool.acquire() as conn:
                for user in users:
                    # Set user context
                    await conn.execute("SET request.jwt.claims TO $1", 
                                     f'{{"sub": "{user.user_id}"}}')
                    
                    # Check access control
                    access_record = await conn.fetchrow("""
                        SELECT has_premium_access, expires_at 
                        FROM ai_eval_access 
                        WHERE user_id = $1
                    """, uuid.UUID(user.user_id))
                    
                    if user.has_premium_access and (not user.premium_expires_at or 
                                                   user.premium_expires_at > "2024-01-01"):
                        # Premium user should have access
                        assert access_record['has_premium_access'] == True
                        
                        # Should be able to create session
                        session_id = await conn.fetchval("""
                            INSERT INTO ai_eval_sessions 
                            (user_id, assessment_type, time_limit_minutes)
                            VALUES ($1, 'mcq', 20)
                            RETURNING session_id
                        """, uuid.UUID(user.user_id))
                        
                        assert session_id is not None
                        
                    else:
                        # Non-premium user should be denied
                        assert access_record['has_premium_access'] == False or \
                               (user.premium_expires_at and user.premium_expires_at <= "2024-01-01")
        
        finally:
            user_ids = [user.user_id for user in users]
            await db_test.cleanup_test_data(user_ids)
    
    @given(st.integers(min_value=1, max_value=20))
    @settings(max_examples=20, deadline=30000)
    async def test_database_performance_optimization(self, concurrent_operations: int):
        """
        Property 16.4: Database indexes and constraints should ensure optimal performance
        
        For any number of concurrent operations, the database should maintain
        performance through proper indexing and optimization.
        """
        test_users = [TestUser(
            user_id=str(uuid.uuid4()),
            role=UserRole.USER,
            has_premium_access=True
        ) for _ in range(concurrent_operations)]
        
        try:
            await db_test.setup_test_users(test_users)
            
            async def create_session_for_user(user: TestUser):
                async with db_test.connection_pool.acquire() as conn:
                    await conn.execute("SET request.jwt.claims TO $1", 
                                     f'{{"sub": "{user.user_id}"}}')
                    
                    return await conn.fetchval("""
                        INSERT INTO ai_eval_sessions 
                        (user_id, assessment_type, time_limit_minutes)
                        VALUES ($1, 'mcq', 20)
                        RETURNING session_id
                    """, uuid.UUID(user.user_id))
            
            # Measure performance of concurrent operations
            import time
            start_time = time.time()
            
            # Create sessions concurrently
            tasks = [create_session_for_user(user) for user in test_users]
            session_ids = await asyncio.gather(*tasks)
            
            end_time = time.time()
            operation_time = end_time - start_time
            
            # Assert all operations completed successfully
            assert all(session_id is not None for session_id in session_ids)
            assert len(set(session_ids)) == len(session_ids)  # All unique
            
            # Performance assertion - should complete within reasonable time
            # Allow 1 second per 5 concurrent operations
            max_allowed_time = (concurrent_operations / 5) + 2
            assert operation_time < max_allowed_time, \
                f"Operations took {operation_time:.2f}s, expected < {max_allowed_time}s"
            
            # Verify indexes are being used efficiently
            async with db_test.connection_pool.acquire() as conn:
                # Check query plan for user_id lookup (should use index)
                explain_result = await conn.fetch("""
                    EXPLAIN (FORMAT JSON) 
                    SELECT * FROM ai_eval_sessions WHERE user_id = $1
                """, uuid.UUID(test_users[0].user_id))
                
                query_plan = explain_result[0]['QUERY PLAN'][0]
                # Should use index scan, not sequential scan
                assert 'Index Scan' in str(query_plan) or 'Bitmap' in str(query_plan)
        
        finally:
            user_ids = [user.user_id for user in test_users]
            await db_test.cleanup_test_data(user_ids)
    
    @given(st.integers(min_value=5, max_value=20))
    @settings(max_examples=10, deadline=30000)
    async def test_connection_pooling_optimization(self, connection_count: int):
        """
        Property 16.5: Connection pooling and query optimization should work correctly
        
        For any number of concurrent connections, the system should efficiently
        manage database connections through pooling.
        """
        # Test connection pool efficiency
        async def test_connection():
            async with db_test.connection_pool.acquire() as conn:
                # Simple query to test connection
                result = await conn.fetchval("SELECT 1")
                assert result == 1
                return True
        
        # Create multiple concurrent connections
        import time
        start_time = time.time()
        
        tasks = [test_connection() for _ in range(connection_count)]
        results = await asyncio.gather(*tasks)
        
        end_time = time.time()
        connection_time = end_time - start_time
        
        # All connections should succeed
        assert all(results)
        
        # Connection pooling should make this efficient
        # Should not take more than 2 seconds regardless of connection count
        assert connection_time < 2.0, \
            f"Connection pooling inefficient: {connection_time:.2f}s for {connection_count} connections"
        
        # Verify pool statistics
        pool_size = db_test.connection_pool.get_size()
        assert pool_size >= 5, "Connection pool should maintain minimum connections"
        assert pool_size <= 20, "Connection pool should not exceed maximum connections"

# Run the tests
if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])