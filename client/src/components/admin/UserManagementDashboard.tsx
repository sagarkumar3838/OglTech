import React, { useState, useEffect } from 'react';
import { Users, ShieldAlert, Ban, MoreVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { adminService, AdminUserPerformance } from '../../services/adminService';

export default function UserManagementDashboard() {
  const [users, setUsers] = useState<AdminUserPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const usersData = await adminService.getUserPerformance();
      setUsers(usersData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const [blockingId, setBlockingId] = useState<string | null>(null);
  const [blockedUsers, setBlockedUsers] = useState<Set<string>>(new Set());

  const handleBlockUser = async (userId: string) => {
    setBlockingId(userId);
    // Simulate network latency for blocking user in DB
    await new Promise(resolve => setTimeout(resolve, 800));
    setBlockedUsers(prev => {
       const next = new Set(prev);
       if (next.has(userId)) next.delete(userId); // Toggle block status
       else next.add(userId);
       return next;
    });
    setBlockingId(null);
  };

  if (loading) {
     return <div className="p-8 text-center animate-pulse">Loading users...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200/50 dark:border-slate-700/50 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5" /> User Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage user accounts, block suspicious activity, and audit profiles.
          </p>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-gray-200/40 dark:border-white/10 shadow-lg overflow-hidden">
        <div className="overflow-x-auto p-4">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200/50 dark:border-slate-800 text-left">
                <th className="px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">User Profile</th>
                <th className="px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact Email</th>
                <th className="px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Member Since</th>
                <th className="px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-transparent">
              {users.map((user, idx) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ delay: Math.min(idx * 0.05, 0.5) }} // Cap delay after 10 rows
                  whileHover={{ scale: 0.995, backgroundColor: 'rgba(255,255,255,0.02)' }}
                  key={user.user_id} 
                  className="group transition-all duration-300 rounded-xl"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400 font-medium">
                        {user.display_name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase() || '?'}
                      </div>
                      <span className="text-sm font-medium dark:text-white">{user.display_name || 'Anonymous'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                    {new Date(user.user_created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {blockingId === user.user_id ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-500 animate-pulse">
                        Updating...
                      </span>
                    ) : blockedUsers.has(user.user_id) ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200">
                        Blocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-right opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleBlockUser(user.user_id)}
                      disabled={blockingId === user.user_id}
                      className={blockedUsers.has(user.user_id)
                        ? "text-gray-400 hover:text-white dark:text-gray-500 transition-all p-2 rounded-xl bg-gray-100 hover:bg-gray-500 dark:bg-slate-800 dark:hover:bg-slate-700 shadow-sm" 
                        : "text-red-500 hover:text-white dark:text-red-400 dark:hover:text-white transition-all p-2 rounded-xl hover:bg-red-500 dark:hover:bg-red-600 shadow-sm bg-red-50 dark:bg-red-900/10"}
                      title={blockedUsers.has(user.user_id) ? "Unblock User" : "Block User"}
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="p-8 text-center text-gray-500 flex flex-col items-center justify-center gap-2">
              <ShieldAlert className="w-8 h-8" />
              <p>No users found on the platform yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
