import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getCurrentUserFromServer } from '@/lib/user-sync'
import { supabaseAdmin } from '@/lib/supabase'
import { PodcastsClient } from './PodcastsClient'

async function getUserPodcasts(userId: string) {
  try {
    const { data, error } = await supabaseAdmin
      .from('podcasts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching user podcasts:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Error fetching user podcasts:', error)
    return []
  }
}

export default async function PodcastsPage() {
  const { userId } = auth()

  if (!userId) {
    redirect('/sign-in')
  }

  const user = await getCurrentUserFromServer(userId)
  const podcasts = await getUserPodcasts(user!.id)

  return <PodcastsClient initialPodcasts={podcasts} />
}