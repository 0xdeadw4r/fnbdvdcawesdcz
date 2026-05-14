import { NextResponse, NextRequest } from 'next/server'

export function middleware(req: any) {
    const { nextUrl } = req
    const authSessionCookie = req.cookies.get('auth_session')?.value
    let isLoggedIn = false
    let role = null

    if (authSessionCookie) {
        try {
            const session = JSON.parse(authSessionCookie)
            isLoggedIn = !!session.userId
            role = session.role
        } catch (e) {
            console.error('[Middleware] session parse fail')
        }
    }

    // Protect admin routes
    if (nextUrl.pathname.startsWith('/admin')) {
        if (!isLoggedIn) {
            return NextResponse.redirect(new URL('/login', nextUrl))
        }

        if (role !== 'admin') {
            return NextResponse.redirect(new URL('/', nextUrl))
        }
    }

    // Protect specific API routes
    if (nextUrl.pathname.startsWith('/api/payment-settings') ||
        nextUrl.pathname.startsWith('/api/create-payment')) {
        if (!isLoggedIn || role !== 'admin') {
            return new NextResponse(
                JSON.stringify({ success: false, message: 'unauthorized' }),
                { status: 401, headers: { 'content-type': 'application/json' } }
            )
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        {
            source: '/admin/:path*',
            missing: [
                { type: 'header', key: 'next-action' },
                { type: 'header', key: 'Next-Action' }
            ],
        },
        '/api/payment-settings',
        '/api/create-payment',
    ],
}
