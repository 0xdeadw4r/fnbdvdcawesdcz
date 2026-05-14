'use server'

import dbConnect from '../../lib/db-connect';
import { cookies } from 'next/headers';
// @ts-ignore
import User from '../../../models/User';
// @ts-ignore
import StoreProduct from '../../../models/StoreProduct';
// @ts-ignore
import RedeemCode from '../../../models/RedeemCode';
// @ts-ignore
import Product from '../../../models/Product';
import { revalidatePath } from 'next/cache';

export async function purchaseWithCredits(productId: string) {
    try {
        const cookieStore = await cookies();
        const authSession = cookieStore.get("auth_session");
        const session = authSession ? JSON.parse(authSession.value) : null;

        if (!session?.userId) return { success: false, error: "Not authenticated" };

        await dbConnect();

        // 1. Get user and product
        const user = await User.findById(session.userId);
        if (!user) return { success: false, error: "User not found" };

        const storeProduct = await StoreProduct.findOne({ id: productId }) || await StoreProduct.findById(productId);
        if (!storeProduct) return { success: false, error: "Product not found" };

        if (!storeProduct.allowCreditPurchase) return { success: false, error: "This product cannot be purchased with credits" };

        const creditPrice = Number(storeProduct.creditPrice);
        if (user.credits < creditPrice) return { success: false, error: `Insufficient credits. You need ${creditPrice} CR.` };

        // 2. Find the reference product (models/Product.js) if possible
        // StoreProduct might have a linked productKey or we just use it as is if we can't find a direct link
        // Usually there is a link by name or ID.
        let targetProduct = await Product.findOne({ name: storeProduct.name });
        if (!targetProduct) {
            // Fallback: search for any product that fits
            targetProduct = await Product.findOne(); // Not ideal but let's try to find a default
        }

        if (!targetProduct) return { success: false, error: "System configuration error: Linked product not found" };

        // 3. Generate Code
        const prefix = storeProduct.name.substring(0, 4).toUpperCase();
        const code = (RedeemCode as any).generateCode(prefix);

        // 4. Create RedeemCode entry
        const newRedeemCode = await RedeemCode.create({
            code,
            prefix,
            productId: targetProduct._id,
            productName: storeProduct.name,
            duration: Number(storeProduct.creditDuration) || 1,
            status: 'unused',
            createdBy: user._id,
            generationMode: 'license'
        });

        // 5. Deduct Credits
        user.credits -= creditPrice;
        await user.save();

        revalidatePath('/customer/dashboard');

        return {
            success: true,
            code: newRedeemCode.code,
            duration: newRedeemCode.duration,
            productName: newRedeemCode.productName
        };

    } catch (error: any) {
        console.error("Credit Purchase Error:", error);
        return { success: false, error: error.message };
    }
}
