/**
 * Lambda: User Profile
 * AWS equivalent → GET/PUT /user-profile (Lambda: UserProfileFunction)
 */

import { invoke } from './gatewayClient';

export interface UserProfile {
  id: string;
  display_name?: string;
  email?: string;
  avatar_url?: string;
  selected_career_id?: string;
  onboarding_complete?: boolean;
}

export async function lambdaGetUserProfile(userId: string): Promise<UserProfile> {
  const res = await invoke<never, UserProfile>({
    path: '/user-profile/{userId}',
    method: 'GET',
    pathParams: { userId },
  });
  if (res.error) throw new Error(res.error);
  return res.data!;
}

export async function lambdaUpdateUserProfile(profile: Partial<UserProfile> & { id: string }): Promise<UserProfile> {
  const res = await invoke<typeof profile, UserProfile>({
    path: '/user-profile',
    method: 'PUT',
    body: profile,
  });
  if (res.error) throw new Error(res.error);
  return res.data!;
}
