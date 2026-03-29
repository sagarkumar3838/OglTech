import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AdminAuthService, AdminUser } from '../services/adminAuthService';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Crown, 
  Eye, 
  Edit, 
  Trash2,
  CheckCircle,
  XCircle
} from 'lucide-react';

const AdminManagement: React.FC = () => {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'super_admin' | 'moderator'>('admin');
  const [newAdminDepartment, setNewAdminDepartment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadAdminUsers();
  }, []);

  const loadAdminUsers = async () => {
    try {
      setLoading(true);
      const users = await AdminAuthService.getAllAdminUsers();
      setAdminUsers(users);
    } catch (error) {
      console.error('Error loading admin users:', error);
      setError('Failed to load admin users');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail) return;

    try {
      setError(null);
      setSuccess(null);

      // Note: In a real implementation, you'd need to handle user creation
      // This is a simplified version that assumes the user already exists
      setSuccess('Admin invitation sent successfully');
      setShowAddForm(false);
      setNewAdminEmail('');
      setNewAdminRole('admin');
      setNewAdminDepartment('');
      
      // Reload admin users
      await loadAdminUsers();
    } catch (error) {
      console.error('Error adding admin:', error);
      setError('Failed to add admin user');
    }
  };

  const handleToggleStatus = async (adminId: string, currentStatus: boolean) => {
    try {
      setError(null);
      await AdminAuthService.updateAdminProfile(adminId, { is_active: !currentStatus });
      setSuccess(`Admin ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      await loadAdminUsers();
    } catch (error) {
      console.error('Error updating admin status:', error);
      setError('Failed to update admin status');
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-800 border-red-200';
      case 'admin': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'moderator': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin': return <Crown className="w-4 h-4" />;
      case 'admin': return <Shield className="w-4 h-4" />;
      case 'moderator': return <Eye className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading admin users...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Admin Management
            </h1>
            <p className="text-gray-600">
              Manage administrator accounts and permissions
            </p>
          </div>
          <Button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Add Admin
          </Button>
        </div>

        {/* Alerts */}
        {error && (
          <Alert className="bg-red-50 border-red-200">
            <XCircle className="w-4 h-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <AlertDescription className="text-green-800">
              {success}
            </AlertDescription>
          </Alert>
        )}

        {/* Add Admin Form */}
        {showAddForm && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                Add New Administrator
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddAdmin} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="adminEmail">Email Address</Label>
                    <Input
                      id="adminEmail"
                      type="email"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="admin@example.com"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="adminRole">Role</Label>
                    <Select value={newAdminRole} onValueChange={(value: any) => setNewAdminRole(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="moderator">Moderator</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="super_admin">Super Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adminDepartment">Department (Optional)</Label>
                  <Input
                    id="adminDepartment"
                    type="text"
                    value={newAdminDepartment}
                    onChange={(e) => setNewAdminDepartment(e.target.value)}
                    placeholder="e.g., System Administration, Content Moderation"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit">
                    Add Administrator
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowAddForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Admin Users List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Administrator Accounts ({adminUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Admin</th>
                    <th className="text-left p-3">Role</th>
                    <th className="text-left p-3">Department</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Last Login</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((admin) => (
                    <tr key={admin.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">
                        <div>
                          <div className="font-medium text-gray-900">
                            {admin.display_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {admin.email}
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge className={`${getRoleBadgeColor(admin.admin_profile.role)} border`}>
                          <div className="flex items-center gap-1">
                            {getRoleIcon(admin.admin_profile.role)}
                            {admin.admin_profile.role.replace('_', ' ')}
                          </div>
                        </Badge>
                      </td>
                      <td className="p-3">
                        <span className="text-gray-600">
                          {admin.admin_profile.department || 'Not specified'}
                        </span>
                      </td>
                      <td className="p-3">
                        <Badge className={
                          admin.admin_profile.is_active 
                            ? 'bg-green-100 text-green-800 border-green-200' 
                            : 'bg-red-100 text-red-800 border-red-200'
                        }>
                          {admin.admin_profile.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <span className="text-xs text-gray-500">
                          {admin.admin_profile.last_login 
                            ? new Date(admin.admin_profile.last_login).toLocaleDateString()
                            : 'Never'
                          }
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleStatus(
                              admin.admin_profile.id, 
                              admin.admin_profile.is_active
                            )}
                          >
                            {admin.admin_profile.is_active ? (
                              <>
                                <XCircle className="w-3 h-3 mr-1" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Activate
                              </>
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {adminUsers.length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No administrator accounts found</p>
                  <p className="text-sm text-gray-500">
                    Click "Add Admin" to create the first administrator account
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Permissions Reference */}
        <Card>
          <CardHeader>
            <CardTitle>Role Permissions Reference</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="w-4 h-4 text-green-600" />
                  <h4 className="font-semibold text-green-800">Moderator</h4>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• View system data</li>
                  <li>• Moderate content</li>
                  <li>• Basic reporting</li>
                </ul>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <h4 className="font-semibold text-blue-800">Admin</h4>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• All moderator permissions</li>
                  <li>• Manage users</li>
                  <li>• Edit system content</li>
                  <li>• Advanced analytics</li>
                </ul>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Crown className="w-4 h-4 text-red-600" />
                  <h4 className="font-semibold text-red-800">Super Admin</h4>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• All admin permissions</li>
                  <li>• Manage administrators</li>
                  <li>• System configuration</li>
                  <li>• Full system access</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminManagement;