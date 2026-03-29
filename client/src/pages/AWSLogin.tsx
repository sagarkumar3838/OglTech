import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { ImageSlider } from '../components/ui/image-slider';
import { AdminAuthService } from '../services/adminAuthService';
import { Eye, EyeOff, Loader2, Shield, Users, UserCheck, Crown } from 'lucide-react';

const AWSLogin: React.FC = () => {
  const [activeTab, setActiveTab] = useState('user');
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      // Check if user is admin and redirect accordingly
      checkUserRoleAndRedirect();
    }
  }, [user, navigate, location]);

  const checkUserRoleAndRedirect = async () => {
    if (!user) return;

    try {
      // Check if user is admin using the service
      const isAdmin = await AdminAuthService.isCurrentUserAdmin();
      
      if (isAdmin) {
        // Update last login timestamp
        await AdminAuthService.updateLastLogin(user.id);
        navigate('/admin-analytics');
      } else {
        const from = (location.state as any)?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
      }
    } catch (error) {
      console.error('Error checking user role:', error);
      // If error, treat as regular user
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !displayName)) return;

    setIsSubmitting(true);
    setError(null);

    try {
      if (isLogin) {
        const { error: signInError } = await signIn(email, password);
        if (signInError) throw signInError;
      } else {
        // Handle signup based on user type
        const metadata = {
          display_name: displayName,
          user_type: activeTab,
          ...(activeTab === 'admin' && { admin_code: adminCode })
        };

        const { user: newUser, error: signUpError } = await signUp(email, password, metadata);
        if (signUpError) throw signUpError;

        // If admin signup, create admin profile
        if (activeTab === 'admin' && newUser) {
          // Verify admin code using the service
          if (!AdminAuthService.validateAdminCode(adminCode)) {
            throw new Error('Invalid admin code');
          }

          // Get role-based permissions
          const permissions = AdminAuthService.getRolePermissions('admin');

          const adminProfile = await AdminAuthService.createAdminProfile(
            newUser.id,
            'admin',
            permissions,
            'System Administration'
          );

          if (!adminProfile) {
            throw new Error('Failed to create admin profile');
          }
        }
      }
    } catch (err: any) {
      setError(err.message || (isLogin ? 'Login failed' : 'Registration failed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setDisplayName('');
    setAdminCode('');
    setError(null);
  };

  const switchTab = (tab: string) => {
    setActiveTab(tab);
    resetForm();
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  const sliderImages = [
    "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=900&auto=format&fit=crop&q=60",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl min-h-[680px] grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border border-white/10">

        {/* Left side: Image Slider */}
        <div className="hidden lg:block">
          <ImageSlider images={sliderImages} interval={4000} />
        </div>

        {/* Right side: Login Form */}
        <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col items-center justify-center p-8">
          <div className="w-full max-w-sm">
            <div className="text-center mb-6">
              <div className="flex items-center justify-center mb-3">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-white mb-1">SkillEval Platform</h1>
              <p className="text-gray-300 text-sm">
                {isLogin ? 'Sign in to access your account' : 'Create your account and start your journey'}
              </p>
            </div>

            <Card className="glass-card border-white/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-center text-white mb-3 text-lg">
                  {isLogin ? 'Sign In' : 'Create Account'}
                </CardTitle>
                <Tabs value={activeTab} onValueChange={switchTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-white/10">
                    <TabsTrigger value="user" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-gray-300">
                      <Users className="w-4 h-4 mr-2" />
                      User
                    </TabsTrigger>
                    <TabsTrigger value="admin" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-gray-300">
                      <Crown className="w-4 h-4 mr-2" />
                      Admin
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>

              <CardContent>
                <Tabs value={activeTab} className="w-full">
                  <TabsContent value="user" className="space-y-4">
                    <div className="text-center mb-4">
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                        <UserCheck className="w-3 h-3 mr-1" />
                        Regular User Access
                      </Badge>
                      <p className="text-gray-400 text-sm mt-2">
                        Access skill assessments, career recommendations, and personal dashboard
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {!isLogin && (
                        <div className="space-y-2">
                          <Label htmlFor="displayName" className="text-gray-200">Display Name</Label>
                          <Input id="displayName" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Enter your display name" required={!isLogin} autoComplete="name" className="bg-white/10 border-white/20 text-white placeholder-gray-400" />
                        </div>
                      )}
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-gray-200">Email Address</Label>
                        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required autoComplete="email" className="bg-white/10 border-white/20 text-white placeholder-gray-400" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-gray-200">Password</Label>
                        <div className="relative">
                          <Input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required minLength={6} autoComplete={isLogin ? 'current-password' : 'new-password'} className="bg-white/10 border-white/20 text-white placeholder-gray-400 pr-10" />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white">
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      {error && (
                        <Alert className="bg-red-500/20 border-red-500/50">
                          <AlertDescription className="text-red-200">{error}</AlertDescription>
                        </Alert>
                      )}
                      <Button type="submit" disabled={isSubmitting || !email || !password || (!isLogin && !displayName)} className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium">
                        {isSubmitting ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />{isLogin ? 'Signing In...' : 'Creating Account...'}</>) : (isLogin ? 'Sign In as User' : 'Create User Account')}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="admin" className="space-y-4">
                    <div className="text-center mb-4">
                      <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                        <Crown className="w-3 h-3 mr-1" />
                        Administrator Access
                      </Badge>
                      <p className="text-gray-400 text-sm mt-2">
                        Access system analytics, user management, and admin dashboard
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {!isLogin && (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="adminDisplayName" className="text-gray-200">Admin Name</Label>
                            <Input id="adminDisplayName" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Enter admin display name" required={!isLogin} autoComplete="name" className="bg-white/10 border-white/20 text-white placeholder-gray-400" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="adminCode" className="text-gray-200">Admin Code</Label>
                            <Input id="adminCode" type="password" value={adminCode} onChange={(e) => setAdminCode(e.target.value)} placeholder="Enter admin access code" required={!isLogin} className="bg-white/10 border-white/20 text-white placeholder-gray-400" />
                            <p className="text-xs text-gray-500">Contact system administrator for admin access code</p>
                          </div>
                        </>
                      )}
                      <div className="space-y-2">
                        <Label htmlFor="adminEmail" className="text-gray-200">Admin Email</Label>
                        <Input id="adminEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter admin email" required autoComplete="email" className="bg-white/10 border-white/20 text-white placeholder-gray-400" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="adminPassword" className="text-gray-200">Password</Label>
                        <div className="relative">
                          <Input id="adminPassword" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" required minLength={8} autoComplete={isLogin ? 'current-password' : 'new-password'} className="bg-white/10 border-white/20 text-white placeholder-gray-400 pr-10" />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white">
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      {error && (
                        <Alert className="bg-red-500/20 border-red-500/50">
                          <AlertDescription className="text-red-200">{error}</AlertDescription>
                        </Alert>
                      )}
                      <Button type="submit" disabled={isSubmitting || !email || !password || (!isLogin && (!displayName || !adminCode))} className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-medium">
                        {isSubmitting ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />{isLogin ? 'Signing In...' : 'Creating Admin Account...'}</>) : (isLogin ? 'Sign In as Admin' : 'Create Admin Account')}
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>

                <div className="mt-6 text-center">
                  <p className="text-gray-400">{isLogin ? "Don't have an account?" : 'Already have an account?'}</p>
                  <button onClick={switchMode} className="text-purple-400 hover:text-purple-300 font-medium mt-1">
                    {isLogin ? 'Create Account' : 'Sign In'}
                  </button>
                </div>

                <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10">
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Demo Credentials:</h4>
                  <div className="text-xs text-gray-400 space-y-1">
                    <p><strong>User:</strong> user@demo.com / password123</p>
                    <p><strong>Admin:</strong> admin@demo.com / admin123</p>
                    <p><strong>Admin Code:</strong> ADMIN2024</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AWSLogin;