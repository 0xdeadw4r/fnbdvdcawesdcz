"use client"

import { useState, useEffect } from "react"

interface AdminUser {
    username: string
    isAdmin: boolean
    isSuperAdmin: boolean
    isOwner: boolean
    isLimitedAdmin: boolean
    permissions: string[]
    [key: string]: any
}

export function useAdminAuth() {
    const [user, setUser] = useState<AdminUser | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await fetch("/api/main/me")
                const data = await res.json()
                if (data.isLoggedIn && (data.user?.isAdmin || data.user?.isOwner || data.user?.isSuperAdmin)) {
                    setUser(data.user)
                } else {
                    setUser(null)
                }
            } catch (e) {
                console.error("Failed to fetch admin user", e)
                setUser(null)
            } finally {
                setLoading(false)
            }
        }

        fetchUser()
    }, [])

    const hasPermission = (permissionId: string) => {
        if (!user) return false

        // Super Admin and Owner have full access
        if (user.isSuperAdmin || user.isOwner || user.username === 'admin') return true

        // Limited admins check permissions
        if (user.isLimitedAdmin || user.adminLevel === 'limited') {
            return user.permissions?.includes(permissionId) ?? false
        }

        // Regular Admins (Legacy) have full access unless specified otherwise
        if (user.isAdmin) return true

        return false
    }

    return { user, loading, hasPermission }
}
