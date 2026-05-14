"use client"
import { useState, useEffect } from "react"
import { UserPlus, Search, Trash2, Edit3, Loader2, Check, X } from "lucide-react"

interface User {
    _id: string
    username: string
    email?: string
    isAdmin?: boolean
    isSuperAdmin?: boolean
    lastLoginAt?: string
    plan?: string
    customScanLimit?: number | null
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [isCreating, setIsCreating] = useState(false)
    const [editingUser, setEditingUser] = useState<User | null>(null)
    const [newUserData, setNewUserData] = useState({ username: '', password: '', isAdmin: false, plan: 'free', customScanLimit: '' })
    const [editFormData, setEditFormData] = useState({ plan: 'free', customScanLimit: '', isAdmin: false })
    const [actionLoading, setActionLoading] = useState<string | null>(null)
    const [error, setError] = useState("")

    const [currentUser, setCurrentUser] = useState<any>(null)

    useEffect(() => {
        fetch('/api/main/me').then(res => res.json()).then(data => {
            setCurrentUser(data.user)
            if (data.user?.username === 'admin') fetchUsers()
        })
    }, [])

    const fetchUsers = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/admin/users')
            if (res.ok) setUsers(await res.json())
        } catch (e) { console.error(e) }
        setLoading(false)
    }

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setActionLoading('create')
        try {
            const res = await fetch('/api/admin/create-account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUserData)
            })
            if (res.ok) {
                setIsCreating(false)
                setNewUserData({ username: '', password: '', isAdmin: false, plan: 'free', customScanLimit: '' })
                fetchUsers()
            } else {
                const d = await res.json()
                setError(d.error || 'Failed to create user')
            }
        } catch { setError('Something went wrong') }
        setActionLoading(null)
    }

    const handleDeleteUser = async (userId: string, username: string) => {
        if (!confirm(`Delete user "${username}"? This cannot be undone.`)) return
        setActionLoading(userId)
        try {
            const res = await fetch('/api/admin/delete-user', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username })
            })
            if (res.ok) {
                setUsers(users.filter(u => u._id !== userId))
            } else {
                const d = await res.json()
                alert(d.error || 'Failed to delete user.')
            }
        } catch { alert('Something went wrong.') }
        setActionLoading(null)
    }

    const handleSaveUserEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingUser) return

        setActionLoading(editingUser._id + '_edit')
        try {
            const payload = {
                username: editingUser.username,
                isAdmin: editFormData.isAdmin,
                plan: editFormData.plan,
                customScanLimit: editFormData.customScanLimit === '' ? null : Number(editFormData.customScanLimit)
            }

            const res = await fetch('/api/admin/update-user', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })

            if (res.ok) {
                const refreshedUser = await res.json()
                setUsers(users.map(u => u._id === editingUser._id ? refreshedUser.user : u))
                setEditingUser(null)
            } else {
                alert('Failed to update user.')
            }
        } catch { alert('Something went wrong.') }
        setActionLoading(null)
    }

    const openEditPanel = (user: User) => {
        if (editingUser?._id === user._id) {
            setEditingUser(null)
        } else {
            setEditingUser(user)
            setEditFormData({
                plan: user.plan || 'free',
                customScanLimit: user.customScanLimit?.toString() || '',
                isAdmin: !!user.isAdmin
            })
        }
    }

    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6 max-w-5xl">
            {/* Page header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black tracking-tight">User Management</h1>
                    <p className="text-zinc-400 text-sm mt-0.5">Create and manage .p9th accounts.</p>
                </div>
                <button
                    onClick={() => { setIsCreating(true); setError("") }}
                    className="flex items-center gap-2 bg-black hover:bg-zinc-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all"
                >
                    <UserPlus className="w-4 h-4" />
                    Create Account
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">{error}</div>
            )}

            {/* Create user form */}
            {isCreating && (
                <div className="bg-white border border-zinc-100 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-base font-semibold text-black">New User</h2>
                        <button onClick={() => setIsCreating(false)} className="p-1.5 hover:bg-zinc-50 rounded-lg transition-colors">
                            <X className="w-4 h-4 text-zinc-400" />
                        </button>
                    </div>
                    <form onSubmit={handleCreateUser} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">Username</label>
                                <input
                                    required
                                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 bg-white text-black text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                    value={newUserData.username}
                                    onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">Password</label>
                                <input
                                    type="password"
                                    required
                                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 bg-white text-black text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                    value={newUserData.password}
                                    onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                            <div>
                                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">Plan</label>
                                <select
                                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 bg-white text-black text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                    value={newUserData.plan}
                                    onChange={(e) => setNewUserData({ ...newUserData, plan: e.target.value })}
                                >
                                    <option value="free">Free (2 scans)</option>
                                    <option value="basic">Basic (10 scans)</option>
                                    <option value="pro">Pro (50 scans)</option>
                                    <option value="premium">Premium (Unlimited)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">Custom Scan Limit <span className="text-zinc-300 font-normal lowercase">(optional)</span></label>
                                <input
                                    type="number"
                                    placeholder="Overrides plan limit"
                                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 bg-white text-black text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all placeholder:text-zinc-300"
                                    value={newUserData.customScanLimit}
                                    onChange={(e) => setNewUserData({ ...newUserData, customScanLimit: e.target.value })}
                                />
                            </div>
                        </div>
                        <label className="flex items-center gap-2.5 cursor-pointer pt-2">
                            <input
                                type="checkbox"
                                checked={newUserData.isAdmin}
                                onChange={(e) => setNewUserData({ ...newUserData, isAdmin: e.target.checked })}
                                className="w-4 h-4 rounded accent-black"
                            />
                            <span className="text-sm text-zinc-600 font-medium">Grant admin privileges</span>
                        </label>
                        <div className="flex justify-end gap-3 pt-1">
                            <button type="button" onClick={() => setIsCreating(false)} className="text-sm font-medium text-zinc-400 hover:text-black px-4 py-2 transition-colors">
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoading === 'create'}
                                className="flex items-center gap-2 bg-black text-white text-sm font-semibold px-6 py-2 rounded-xl hover:bg-zinc-800 transition-all disabled:opacity-50"
                            >
                                {actionLoading === 'create' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                Save User
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-300" />
                <input
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 bg-white text-black text-sm placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                    placeholder="Search users…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="bg-white border border-zinc-100 rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-zinc-100 bg-zinc-50/60">
                            {['User', 'Role', 'Plan', 'Last Login', 'Actions'].map(h => (
                                <th key={h} className="px-5 py-3.5 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="px-5 py-12 text-center">
                                    <Loader2 className="w-5 h-5 animate-spin text-zinc-300 mx-auto" />
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-5 py-12 text-center text-sm text-zinc-300">No users found.</td>
                            </tr>
                        ) : filteredUsers.map((user) => (
                            <tr key={user._id} className="hover:bg-zinc-50/60 transition-colors">
                                {/* User */}
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white font-bold text-xs shrink-0">
                                            {user.username.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-black">{user.username}</div>
                                            {user.email && <div className="text-xs text-zinc-400">{user.email}</div>}
                                        </div>
                                    </div>
                                </td>
                                {/* Role */}
                                <td className="px-5 py-4">
                                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg ${user.isSuperAdmin ? 'bg-black text-white' :
                                        user.isAdmin ? 'bg-zinc-900 text-white' :
                                            'bg-zinc-100 text-zinc-600'
                                        }`}>
                                        {user.isSuperAdmin ? 'Super Admin' : user.isAdmin ? 'Admin' : 'User'}
                                    </span>
                                </td>
                                {/* Plan */}
                                <td className="px-5 py-4">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-black capitalize">{user.plan || 'Free'}</span>
                                        {user.customScanLimit !== undefined && user.customScanLimit !== null ? (
                                            <span className="text-[10px] text-zinc-400 font-medium">Cap: {user.customScanLimit}</span>
                                        ) : null}
                                    </div>
                                </td>
                                {/* Last login */}
                                <td className="px-5 py-4 text-sm text-zinc-400">
                                    {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Never'}
                                </td>
                                {/* Actions */}
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-1.5">
                                        {/* Edit — toggle admin */}
                                        <button
                                            onClick={() => openEditPanel(user)}
                                            className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400 hover:text-black transition-colors"
                                            title="Edit user"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                        </button>
                                        {/* Delete */}
                                        <button
                                            onClick={() => handleDeleteUser(user._id, user.username)}
                                            disabled={actionLoading === user._id}
                                            className="p-2 hover:bg-red-50 rounded-lg text-zinc-400 hover:text-red-500 transition-colors disabled:opacity-50"
                                            title="Delete user"
                                        >
                                            {actionLoading === user._id
                                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                                : <Trash2 className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Inline edit panel */}
                {editingUser && (
                    <div className="border-t border-zinc-100 bg-zinc-50/60 px-5 py-5">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-sm font-semibold text-black">Editing User <span className="font-bold">@{editingUser.username}</span></p>
                                <p className="text-xs text-zinc-400 mt-0.5">Adjust plan tiers and permissions</p>
                            </div>
                            <button onClick={() => setEditingUser(null)} className="p-1.5 hover:bg-zinc-200/50 rounded-lg transition-colors">
                                <X className="w-4 h-4 text-zinc-400 hover:text-black" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveUserEdit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                            {/* Plan Input */}
                            <div>
                                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">Plan</label>
                                <select
                                    className="w-full h-9 px-3 rounded-lg border border-zinc-200 bg-white text-black text-sm focus:outline-none focus:border-black transition-colors"
                                    value={editFormData.plan}
                                    onChange={(e) => setEditFormData({ ...editFormData, plan: e.target.value })}
                                >
                                    <option value="free">Free (2 scans)</option>
                                    <option value="basic">Basic (10 scans)</option>
                                    <option value="pro">Pro (50 scans)</option>
                                    <option value="premium">Premium (Unlimited)</option>
                                </select>
                            </div>

                            {/* Custom Scans Limit Input */}
                            <div>
                                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">Custom Scan Override</label>
                                <input
                                    type="number"
                                    placeholder="Leave blank for plan default"
                                    className="w-full h-9 px-3 rounded-lg border border-zinc-200 bg-white text-black text-sm focus:outline-none focus:border-black transition-colors placeholder:text-zinc-300"
                                    value={editFormData.customScanLimit}
                                    onChange={(e) => setEditFormData({ ...editFormData, customScanLimit: e.target.value })}
                                />
                            </div>

                            {/* Permissions */}
                            <div className="pb-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={editFormData.isAdmin}
                                        onChange={(e) => setEditFormData({ ...editFormData, isAdmin: e.target.checked })}
                                        className="w-4 h-4 rounded accent-black"
                                    />
                                    <span className="text-sm text-black font-medium">Admin Privileges</span>
                                </label>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end pt-1">
                                <button
                                    type="submit"
                                    disabled={actionLoading === editingUser._id + '_edit'}
                                    className="flex items-center gap-2 bg-black hover:bg-zinc-800 text-white text-xs font-semibold px-5 h-9 rounded-lg transition-all disabled:opacity-50"
                                >
                                    {actionLoading === editingUser._id + '_edit' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    )
}
