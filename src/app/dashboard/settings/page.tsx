import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { UserButton, currentUser } from '@clerk/nextjs'
import { CogIcon, CreditCardIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'

export default async function SettingsPage() {
  const { userId } = auth()
  const user = await currentUser()

  if (!userId) {
    redirect('/sign-in')
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-2">Manage your account and subscription</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Profile Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CogIcon className="h-5 w-5" />
                Profile Settings
              </CardTitle>
              <CardDescription>
                Manage your account information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <UserButton afterSignOutUrl="/" />
                  <div>
                    <p className="font-medium">{user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : 'User'}</p>
                    <p className="text-sm text-gray-600">{user?.emailAddresses[0]?.emailAddress}</p>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <p>Profile and account settings are managed through Clerk.</p>
                  <p>Click on your profile avatar to access full account settings.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Subscription */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCardIcon className="h-5 w-5" />
                Subscription
              </CardTitle>
              <CardDescription>
                Current plan and billing information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">Current Plan</span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                      Free
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Limited to 3 podcasts per month
                  </p>
                </div>
                <Button className="w-full">
                  Upgrade to Pro
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Security */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheckIcon className="h-5 w-5" />
                Security
              </CardTitle>
              <CardDescription>
                Account security and privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-gray-600">
                  <p>Security settings are managed through Clerk.</p>
                  <p>Access password, 2FA, and session settings via your profile.</p>
                </div>
                <Button variant="outline" className="w-full">
                  Manage Security
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Usage Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Statistics</CardTitle>
              <CardDescription>
                Your current usage this month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Podcasts Created</span>
                  <span className="font-medium">0 / 3</span>
                </div>
                <div className="flex justify-between">
                  <span>Transcripts Generated</span>
                  <span className="font-medium">0 / 3</span>
                </div>
                <div className="flex justify-between">
                  <span>Cover Arts Generated</span>
                  <span className="font-medium">0 / 3</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                  <div className="bg-primary h-2 rounded-full" style={{ width: '0%' }}></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}