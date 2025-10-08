import { getAuth } from '@clerk/nextjs/server'
import { NextRequest } from 'next/server'
import { supabaseAdmin } from './supabase'
import { User } from '@/types'

// For API routes
export async function getCurrentUserFromAPI(request: NextRequest): Promise<User | null> {
  try {
    const { userId } = getAuth(request)
    console.log('getCurrentUserFromAPI - userId:', userId)

    if (!userId) {
      return null
    }

    try {
      // Get user from our database
      const { data: existingUser, error } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('clerk_user_id', userId)
        .single()

      if (error) {
        console.error('Database error fetching user:', error)

        // If user doesn't exist, we'll create a basic record
        if (error.code === 'PGRST116') {
          const { data: newUser, error: createError } = await supabaseAdmin
            .from('users')
            .insert([
              {
                clerk_user_id: userId,
                email: `user-${userId}@temp.com`, // Temporary email
                full_name: 'User', // Will be updated by webhook
                subscription_tier: 'free'
              }
            ])
            .select()
            .single()

          if (createError) {
            console.error('Error creating temporary user:', createError)
            return null
          }

          console.log('Created new user:', newUser)
          return newUser as User
        }
        return null
      }

      return existingUser as User
    } catch (error) {
      console.error('Error getting current user:', error)
      return null
    }
  } catch (error) {
    console.error('Auth error in getCurrentUserFromAPI:', error)
    return null
  }
}

// For server components
export async function getCurrentUserFromServer(): Promise<User | null> {
  try {
    const { auth: serverAuth } = await import('@clerk/nextjs/server');
    const { userId } = serverAuth();
    console.log('getCurrentUserFromServer - userId:', userId)

    if (!userId) {
      return null
    }

    try {
      // Get user from our database
      const { data: existingUser, error } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('clerk_user_id', userId)
        .single()

      if (error) {
        console.error('Database error fetching user:', error)

        // If user doesn't exist, we'll create a basic record
        if (error.code === 'PGRST116') {
          const { data: newUser, error: createError } = await supabaseAdmin
            .from('users')
            .insert([
              {
                clerk_user_id: userId,
                email: `user-${userId}@temp.com`, // Temporary email
                full_name: 'User', // Will be updated by webhook
                subscription_tier: 'free'
              }
            ])
            .select()
            .single()

          if (createError) {
            console.error('Error creating temporary user:', createError)
            return null
          }

          console.log('Created new user from server:', newUser)
          return newUser as User
        }
        return null
      }

      return existingUser as User
    } catch (error) {
      console.error('Error getting current user:', error)
      return null
    }
  } catch (error) {
    console.error('Auth error in getCurrentUserFromServer:', error)
    return null
  }
}

// Backward compatibility function
export async function getCurrentUser(request?: NextRequest): Promise<User | null> {
  if (request) {
    return getCurrentUserFromAPI(request);
  } else {
    return getCurrentUserFromServer();
  }
}

export async function updateUserSubscription(tier: 'free' | 'starter' | 'premium' | 'pro' | 'agency'): Promise<boolean> {
  try {
    const { auth: serverAuth } = await import('@clerk/nextjs/server');
    const { userId } = serverAuth();

    if (!userId) {
      return false;
    }

    try {
      const { error } = await supabaseAdmin
        .from('users')
        .update({ subscription_tier: tier, updated_at: new Date().toISOString() })
        .eq('clerk_user_id', userId)

      return !error
    } catch (error) {
      console.error('Error updating user subscription:', error)
      return false
    }
  } catch (error) {
    console.error('Error getting auth in updateUserSubscription:', error)
    return false
  }
}