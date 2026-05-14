"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { Shield, User, UserPlus, Zap, Activity } from "lucide-react"

export default function DiscordToolsClient() {
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)

    // Humanizer State
    const [humanizerToken, setHumanizerToken] = useState("")
    const [displayName, setDisplayName] = useState("")
    const [bio, setBio] = useState("")
    const [pronouns, setPronouns] = useState("")

    // Joiner State
    const [joinToken, setJoinToken] = useState("")
    const [inviteCode, setInviteCode] = useState("")

    // Vanity State
    const [vanityToken, setVanityToken] = useState("")
    const [targetGuildId, setTargetGuildId] = useState("")

    const handleHumanize = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/discord/humanize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: humanizerToken, displayName, bio, pronouns })
            })
            const data = await res.json()
            if (data.success) {
                toast({ title: "Success", description: "Humanization complete" })
            } else {
                toast({ title: "Error", description: data.error, variant: "destructive" })
            }
        } catch (e) {
            toast({ title: "Error", description: "Request failed", variant: "destructive" })
        }
        setLoading(false)
    }

    const handleJoin = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/discord/join', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: joinToken, inviteCode })
            })
            const data = await res.json()
            if (data.success) {
                toast({ title: "Success", description: "Joined server" })
            } else {
                toast({ title: "Error", description: data.error, variant: "destructive" })
            }
        } catch (e) {
            toast({ title: "Error", description: "Request failed", variant: "destructive" })
        }
        setLoading(false)
    }

    const handleVanity = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/discord/vanity/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: vanityToken, targetGuildId })
            })
            const data = await res.json()
            if (data.success) {
                toast({ title: "Success", description: "Vanity Guard started" })
            } else {
                toast({ title: "Error", description: data.error, variant: "destructive" })
            }
        } catch (e) {
            toast({ title: "Error", description: "Request failed", variant: "destructive" })
        }
        setLoading(false)
    }

    return (
        <div className="container mx-auto py-10 space-y-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-4xl font-bold tracking-tight">.p9th Discord Tools</h1>
                <p className="text-muted-foreground">Unified automation suite for high-performance Discord management.</p>
            </div>

            <Tabs defaultValue="humanizer" className="w-full">
                <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
                    <TabsTrigger value="humanizer"><User className="w-4 h-4 mr-2" /> Humanizer</TabsTrigger>
                    <TabsTrigger value="joiner"><UserPlus className="w-4 h-4 mr-2" /> Joiner</TabsTrigger>
                    <TabsTrigger value="vanity"><Shield className="w-4 h-4 mr-2" /> Vanity</TabsTrigger>
                    <TabsTrigger value="generator"><Zap className="w-4 h-4 mr-2" /> Gen</TabsTrigger>
                </TabsList>

                <TabsContent value="humanizer" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Account Humanizer</CardTitle>
                            <CardDescription>Update profile details to make accounts look authentic.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label>Discord Token</Label>
                                <Input placeholder="Paste token here" value={humanizerToken} onChange={(e) => setHumanizerToken(e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label>Display Name</Label>
                                    <Input placeholder="New Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Pronouns</Label>
                                    <Input placeholder="he/him" value={pronouns} onChange={(e) => setPronouns(e.target.value)} />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label>Bio</Label>
                                <Textarea placeholder="Write a short bio..." value={bio} onChange={(e) => setBio(e.target.value)} />
                            </div>
                            <Button className="w-full" onClick={handleHumanize} disabled={loading}>
                                {loading ? "Processing..." : "Update Profile"}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="joiner" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Server Joiner</CardTitle>
                            <CardDescription>Instantly join servers using tokens or OAuth2.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label>Discord Token</Label>
                                <Input placeholder="Paste token here" value={joinToken} onChange={(e) => setJoinToken(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label>Invite Code / URL</Label>
                                <Input placeholder="https://discord.gg/..." value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} />
                            </div>
                            <Button className="w-full" onClick={handleJoin} disabled={loading}>
                                {loading ? "Processing..." : "Join Server"}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="vanity" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Vanity Guard & Sniper</CardTitle>
                            <CardDescription>Protects your vanity URL and snipes released ones.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label>Self Token</Label>
                                <Input placeholder="Your token" value={vanityToken} onChange={(e) => setVanityToken(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label>Target Guild ID</Label>
                                <Input placeholder="The server to claim vanity for" value={targetGuildId} onChange={(e) => setTargetGuildId(e.target.value)} />
                            </div>
                            <Button className="w-full" onClick={handleVanity} disabled={loading}>
                                {loading ? "Starting..." : "Enable Protection"}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="generator" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Token Generator (EXE Hub)</CardTitle>
                            <CardDescription>Download the .p9th standalone generator for best results.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center justify-center p-12 space-y-6">
                            <Zap className="w-16 h-16 text-primary animate-pulse" />
                            <div className="text-center">
                                <h3 className="text-xl font-bold">Stealth Bypass Engine</h3>
                                <p className="text-muted-foreground">Generation requires local hardware fingerprinting to bypass detection.</p>
                            </div>
                            <Button variant="outline" className="w-full max-w-sm">
                                Download .p9th Gen EXE
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
