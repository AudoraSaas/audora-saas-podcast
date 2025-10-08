import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { Webhook } from 'svix'
import { headers } from 'next/headers'

const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET || 'whsec_your_webhook_secret'

export async function POST(req: NextRequest) {
  try {
    const headerPayload = headers()
    const svix_id = headerPayload.get('svix-id')
    const svix_timestamp = headerPayload.get('svix-timestamp')
    const svix_signature = headerPayload.get('svix-signature')

    if (!svix_id || !svix_timestamp || !svix_signature) {
      return new NextResponse('Error: Missing svix headers', { status: 400 })
    }

    const payload = await req.json()
    const body = JSON.stringify(payload)

    const wh = new Webhook(WEBHOOK_SECRET)
    let evt: any

    try {
      evt = wh.verify(body, {
        'svix-id': svix_id,
        'svix-timestamp': svix_timestamp,
        'svix-signature': svix_signature,
      }) as any
    } catch (err) {
      console.error('Error verifying webhook:', err)
      return new NextResponse('Error: Invalid signature', { status: 400 })
    }

    const eventType = evt.type

    if (eventType === 'user.created') {
      const { id, email_addresses, first_name, last_name } = evt.data

      await supabaseAdmin
        .from('users')
        .insert([
          {
            clerk_user_id: id,
            email: email_addresses[0]?.email_address || '',
            full_name: `${first_name || ''} ${last_name || ''}`.trim() || undefined,
            subscription_tier: 'free'
          }
        ])

      console.log('User created successfully:', id)
    }

    if (eventType === 'user.updated') {
      const { id, email_addresses, first_name, last_name } = evt.data

      await supabaseAdmin
        .from('users')
        .update({
          email: email_addresses[0]?.email_address || '',
          full_name: `${first_name || ''} ${last_name || ''}`.trim() || undefined,
          updated_at: new Date().toISOString()
        })
        .eq('clerk_user_id', id)

      console.log('User updated successfully:', id)
    }

    if (eventType === 'user.deleted') {
      const { id } = evt.data

      await supabaseAdmin
        .from('users')
        .delete()
        .eq('clerk_user_id', id)

      console.log('User deleted successfully:', id)
    }

    return NextResponse.json({ message: 'Webhook processed' }, { status: 200 })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}