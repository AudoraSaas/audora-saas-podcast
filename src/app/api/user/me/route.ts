import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUserFromAPI } from '@/lib/user-sync'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserFromAPI(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        subscriptionTier: user.subscriptionTier
      }
    })

  } catch (error) {
    console.error('Error fetching user info:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}