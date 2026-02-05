import { supabase } from './authService';
import { UserProfile } from '../types';

export class UserProfileService {
  /**
   * Get user profile by user ID
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }

      return data as UserProfile;
    } catch (error) {
      console.error('Error in getUserProfile:', error);
      return null;
    }
  }

  /**
   * Get current user's profile
   */
  async getCurrentUserProfile(): Promise<UserProfile | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return null;
      }

      return this.getUserProfile(user.id);
    } catch (error) {
      console.error('Error in getCurrentUserProfile:', error);
      return null;
    }
  }

  /**
   * Get user's full name
   */
  getFullName(profile: UserProfile | null): string {
    if (!profile) {
      return 'User';
    }
    return `${profile.first_name} ${profile.last_name}`.trim();
  }

  /**
   * Get user's initials for avatar
   */
  getInitials(profile: UserProfile | null): string {
    if (!profile) {
      return 'U';
    }
    const firstInitial = profile.first_name?.charAt(0)?.toUpperCase() || '';
    const lastInitial = profile.last_name?.charAt(0)?.toUpperCase() || '';
    return `${firstInitial}${lastInitial}` || 'U';
  }
}

export const userProfileService = new UserProfileService();

