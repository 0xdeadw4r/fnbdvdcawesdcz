'use server'

import { getSettings, saveSettings } from '@/lib/db';
import dbConnect from '@/lib/db-connect';
import { revalidatePath } from 'next/cache';
// @ts-ignore
import SystemSetting from '../../../models/SystemSetting';
// @ts-ignore
import User from '../../../models/User';
import { cookies } from 'next/headers';
// @ts-ignore
import NotificationSetting from '../../../models/NotificationSetting';

export async function getFlashSaleStatus() {
    await dbConnect();
    const setting = await SystemSetting.findOne({ key: 'flash_sale_config' });

    if (!setting || !setting.value) {
        return { active: false, discountPercent: 0, endTime: null };
    }

    const config = setting.value;
    const now = new Date();
    const endTime = new Date(config.endTime);

    const isActive = config.active && endTime > now;

    return {
        active: isActive,
        discountPercent: isActive ? Number(config.discountPercent) : 0,
        endTime: isActive ? config.endTime : null
    };
}

export async function updateFlashSaleConfig(data: { active: boolean, discountPercent: number, endTime: string }) {
    try {
        const cookieStore = await cookies();
        const authSession = cookieStore.get("auth_session");
        const session = authSession ? JSON.parse(authSession.value) : null;

        if (!session?.userId) return { success: false, error: "Not authenticated" };

        await dbConnect();
        const user = await User.findById(session.userId);
        if (!user || (!user.isAdmin && !user.isOwner && !user.isSuperAdmin)) {
            return { success: false, error: "Unauthorized" };
        }

        await SystemSetting.findOneAndUpdate(
            { key: 'flash_sale_config' },
            {
                key: 'flash_sale_config',
                value: data,
                description: 'Flash Sale Configuration'
            },
            { upsert: true, new: true }
        );

        revalidatePath('/');
        revalidatePath('/admin/marketing');
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}
export async function getNotificationSettings() {
    await dbConnect();
    const settings = await NotificationSetting.findOne();
    if (!settings) {
        return {
            enabled: true,
            mode: 'fake',
            fakeMessages: [
                "Someone from {city} just bought {product}!",
                "New purchase: {product} by a user in {city}!",
                "Flash Sale alert! {product} just redeemed with credits.",
                "Welcome our newest user from {city}!"
            ],
            cities: ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad"],
            interval: 30,
            displayDuration: 5
        };
    }
    return JSON.parse(JSON.stringify(settings));
}

export async function updateNotificationSettings(data: any) {
    try {
        const cookieStore = await cookies();
        const authSession = cookieStore.get("auth_session");
        const session = authSession ? JSON.parse(authSession.value) : null;

        if (!session?.userId) return { success: false, error: "Not authenticated" };

        await dbConnect();
        const user = await User.findById(session.userId);
        if (!user || (!user.isAdmin && !user.isOwner && !user.isSuperAdmin)) {
            return { success: false, error: "Unauthorized" };
        }

        await NotificationSetting.findOneAndUpdate({}, data, { upsert: true, new: true });
        revalidatePath('/');
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}
