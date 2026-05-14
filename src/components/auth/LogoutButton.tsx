"use client"

import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"

export function LogoutButton() {
    const handleLogout = async () => {
        await fetch("/api/main/logout", { method: "POST" })
        window.location.href = "/login"
    }

    return (
        <Button
            variant="destructive"
            onClick={handleLogout}
            className="w-full sm:w-auto"
        >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
        </Button>
    )
}
