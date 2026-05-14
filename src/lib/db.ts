import dbConnect from './db-connect';
// @ts-ignore
import User from '../../models/User';
// @ts-ignore
import SystemSetting from '../../models/SystemSetting';

// Define Interfaces matching what actions.ts expects
export interface Product {
    id: string;
    name: string;
    price: number;
    monthlyPrice?: number;
    lifetimePrice?: number;
    description: string;
    images: string[];
    category: string;
    features: string[];
    isFeatured?: boolean;
    isNewItem?: boolean;
    reviews?: any[];
    status?: 'active' | 'draft' | 'archived' | 'out_of_stock';
}

export interface Settings {
    [key: string]: any;
}

export async function getProducts(): Promise<Product[]> {
    return []; // Feature decommissioned
}

export async function saveProducts(products: any[]) {
    // Feature decommissioned
}

export async function getOrders() {
    return []; // Feature decommissioned
}

export async function saveOrders(orders: any[]) {
    // Feature decommissioned
}

export async function getCustomers() {
    try {
        await dbConnect();
        const users = await User.find({}).lean();
        return users.map((u: any) => ({
            ...u,
            _id: u._id.toString(),
            id: u._id.toString(),
            name: u.username || 'Unknown',
            email: u.email || '',
            phone: u.discordId || 'N/A',
            createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : null,
            updatedAt: u.updatedAt ? new Date(u.updatedAt).toISOString() : null
        }));
    } catch (e) {
        console.warn("getCustomers failed:", (e as any).message);
        return [];
    }
}

export async function getSettings() {
    try {
        await dbConnect();
        const mainSettings = await SystemSetting.findOne({ key: 'main_ui_settings' }).lean() as any;
        if (mainSettings && mainSettings.value) {
            return typeof mainSettings.value === 'string' ? JSON.parse(mainSettings.value) : mainSettings.value;
        }
    } catch (e) {
        console.warn("getSettings DB failed:", (e as any).message);
    }

    // Default Fallback
    return {
        categories: [
            { id: '1', name: 'PC', slug: 'pc' },
            { id: '2', name: 'Mobile', slug: 'mobile' },
            { id: '3', name: 'Services', slug: 'services' },
            { id: '4', name: 'Tools', slug: 'tools' }
        ],
        hero: {
            title: '.p9th Forensic',
            subtitle: 'Professional Security Scanning',
            buttonText: 'Get Started',
            buttonLink: '/dashboard',
            slides: []
        },
        featuredProducts: [],
        footer: {
            about: '.p9th Forensic',
            contact: 'Support',
            socials: { facebook: '', twitter: '', instagram: '' }
        }
    };
}

export async function saveSettings(settings: any) {
    try {
        await dbConnect();
        await SystemSetting.findOneAndUpdate(
            { key: 'main_ui_settings' },
            { value: settings },
            { upsert: true }
        );
    } catch (e) {
        console.warn("saveSettings DB failed:", (e as any).message);
    }
}

export async function getPaymentSettings() {
    return { success: false, message: "Service decommissioned" };
}

export async function savePaymentSettings(settings: any) {
    // Feature decommissioned
}
