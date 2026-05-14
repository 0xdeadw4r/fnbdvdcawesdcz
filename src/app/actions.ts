'use server'

import { getProducts, getOrders, getSettings, saveSettings } from '@/lib/db';
import dbConnect from '@/lib/db-connect';
import { revalidatePath } from 'next/cache';
// @ts-ignore
import User from '../../models/User';
// @ts-ignore
import Address from '../../models/Address';
// @ts-ignore
import SystemSetting from '../../models/SystemSetting';

import mongoose from 'mongoose';
import bcrypt from "bcryptjs"
import { cookies } from "next/headers";
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Store logic decommissioned
export async function initiatePayment() { return { success: false, error: "Service decommissioned" }; }
export async function verifyPayment() { return { success: false, error: "Service decommissioned" }; }
export async function fetchProducts() { return []; }
export async function fetchProductById() { return null; }
export async function updateProduct() { return { success: false }; }
export async function createProduct() { return { success: false }; }
export async function submitReview() { return { success: false }; }
export async function fetchMetrics() { return { totalRevenue: 0, todaysOrders: 0, monthlyOrders: 0, returnRate: "0%" }; }
export async function fetchOrders() { return []; }
export async function fetchCustomers() { return []; }
export async function createOrder() { return { success: false }; }
export async function placeOrder() { return { success: false }; }
export async function updateOrderStatus(orderId?: string, status?: string) { return { success: false }; }
export async function fetchPendingUPIOrders() { return []; }
export async function approveUPIOrder() { return { success: false }; }
export async function rejectUPIOrder() { return { success: false }; }
export async function updateProductStatus() { return { success: true }; }
export async function deleteProduct() { return { success: true }; }
export async function updateReviewStatus() { return { success: true }; }
export async function replyToReview() { return { success: true }; }
export async function deleteReview() { return { success: true }; }
export async function togglePinReview() { return { success: true }; }

export async function fetchSettings() { return await getSettings(); }
export async function updateSettings(settings: any) {
    return await saveSettings(settings);
}

export async function uploadImage(formData: FormData) {
    const file = formData.get('file') as File;
    if (!file) return { success: false, error: 'No file' };
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!process.env.CLOUDINARY_CLOUD_NAME) return { success: false, error: 'Cloudinary not configured' };

    try {
        return await new Promise((resolve) => {
            cloudinary.uploader.upload_stream({
                folder: 'site_uploads',
                resource_type: 'auto'
            }, (error, result) => {
                if (error) return resolve({ success: false, error: error.message });
                resolve({ success: true, url: result?.secure_url });
            }).end(buffer);
        });
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function registerUser(formData: FormData) {
    const name = formData.get("name") as string;
    const password = formData.get("password") as string;
    await dbConnect();
    const existing = await User.findOne({ username: name });
    if (existing) return { success: false, error: "User exists" };
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
        username: name,
        password: hashedPassword,
        isAdmin: false,
        whitelisted: true
    });
    return { success: true };
}

export async function addAddress(formData: FormData) {
    const cookieStore = await cookies();
    const authSession = cookieStore.get("auth_session");
    const session = authSession ? JSON.parse(authSession.value) : null;
    if (!session?.userId) return { success: false };

    const houseNumber = formData.get("houseNumber") as string;
    const locality = formData.get("locality") as string;
    const city = formData.get("city") as string;
    const state = formData.get("state") as string;
    const pincode = formData.get("pincode") as string;

    await dbConnect();
    await Address.create({
        userId: session.userId,
        houseNumber, locality, city, state, pincode
    });
    revalidatePath("/dashboard");
    return { success: true };
}

export async function deleteAddress(id: string) {
    await dbConnect();
    await Address.findByIdAndDelete(id);
    revalidatePath("/dashboard");
    return { success: true };
}

export async function getShiprocketToken() { return ''; }
export async function updateShiprocketToken() { return { success: true }; }
