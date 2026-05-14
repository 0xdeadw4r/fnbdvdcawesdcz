import DashboardClient from './DashboardClient'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const metadata = {
    title: 'Dashboard | .p9th',
    description: 'Generate and manage .p9th scan sessions.',
}

export default async function DashboardPage() {
    const cookieStore = await cookies()
    const authSessionCookie = cookieStore.get('auth_session')

    if (!authSessionCookie) {
        redirect('/login')
    }

    let username = 'user';
    try {
        const session = JSON.parse(authSessionCookie.value);
        username = session.username || 'user';
    } catch (e) { }

    return <DashboardClient username={username} />
}
