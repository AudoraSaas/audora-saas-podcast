import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { MicrophoneIcon, PlusIcon } from '@heroicons/react/24/outline'
import { getCurrentUserFromServer } from '@/lib/user-sync'
import { supabaseAdmin } from '@/lib/supabase'
import { formatDate } from '@/lib/date-utils'

async function getUserStats(userId: string) {
  try {
    const podcastsCount = await supabaseAdmin
      .from('podcasts')
      .select('id')
      .eq('user_id', userId)
      .then(({ data, error }) => error ? 0 : data?.length || 0)

    const transcriptsCount = await supabaseAdmin
      .from('podcasts')
      .select('id')
      .eq('user_id', userId)
      .not('transcript', 'is', null)
      .then(({ data, error }) => error ? 0 : data?.length || 0)

    // Get cover arts count with proper join
    const { data: podcasts } = await supabaseAdmin
      .from('podcasts')
      .select('id')
      .eq('user_id', userId)

    const podcastIds = podcasts?.map(p => p.id) || []

    let coverArtsCount = 0
    if (podcastIds.length > 0) {
      coverArtsCount = await supabaseAdmin
        .from('cover_arts')
        .select('id')
        .in('podcast_id', podcastIds)
        .then(({ data, error }) => error ? 0 : data?.length || 0)
    }

    return {
      totalPodcasts: podcastsCount,
      transcriptsGenerated: transcriptsCount,
      coverArtsCreated: coverArtsCount
    }
  } catch (error) {
    console.error('Error fetching user stats:', error)
    return {
      totalPodcasts: 0,
      transcriptsGenerated: 0,
      coverArtsCreated: 0
    }
  }
}

async function getRecentPodcasts(userId: string, limit = 5) {
  try {
    const { data, error } = await supabaseAdmin
      .from('podcasts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching recent podcasts:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Error fetching recent podcasts:', error)
    return []
  }
}

export default async function DashboardPage() {
  const { userId } = auth()

  if (!userId) {
    redirect('/sign-in')
  }

  const user = await getCurrentUserFromServer()
  const stats = await getUserStats(user!.id)
  const recentPodcasts = await getRecentPodcasts(user!.id)

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {user?.fullName || 'User'}! Let's create something amazing.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Podcasts</CardTitle>
              <MicrophoneIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPodcasts}</div>
              <p className="text-xs text-muted-foreground">
                Your podcast episodes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Transcripts Generated</CardTitle>
              <PlusIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.transcriptsGenerated}</div>
              <p className="text-xs text-muted-foreground">
                AI-powered transcripts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cover Arts Created</CardTitle>
              <PlusIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.coverArtsCreated}</div>
              <p className="text-xs text-muted-foreground">
                AI-generated cover art
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Plan</CardTitle>
              <PlusIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{user?.subscriptionTier || 'Free'}</div>
              <p className="text-xs text-muted-foreground">
                <Link href="/dashboard/settings" className="text-primary hover:underline">
                  Upgrade to Pro
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Podcasts</CardTitle>
              <CardDescription>
                Your latest podcast episodes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentPodcasts.length === 0 ? (
                <div className="text-center py-8">
                  <MicrophoneIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No podcasts yet</h3>
                  <p className="text-gray-600 mb-6">Get started by creating your first podcast episode.</p>
                  <Link href="/dashboard/podcasts/new">
                    <Button>
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Create Podcast
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentPodcasts.map((podcast) => (
                    <div key={podcast.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{podcast.title}</h4>
                        <p className="text-sm text-gray-600">
                          Created {formatDate(podcast.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          podcast.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {podcast.status}
                        </span>
                        <Link href={`/dashboard/editor/${podcast.id}`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Get started with these common tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link href="/dashboard/podcasts/new">
                <Button className="w-full">
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Create New Podcast
                </Button>
              </Link>
              <Link href="/dashboard/podcasts">
                <Button variant="outline" className="w-full">
                  <MicrophoneIcon className="h-4 w-4 mr-2" />
                  View All Podcasts
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}