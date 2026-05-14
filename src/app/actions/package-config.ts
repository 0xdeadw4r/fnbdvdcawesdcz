'use server'

import dbConnect from '../../lib/db-connect';
import { revalidatePath } from 'next/cache';
// @ts-ignore
import PackageConfig from '../../../models/PackageConfig';

export async function getPackageConfig() {
    try {
        await dbConnect();
        let config = await PackageConfig.findOne({ configKey: 'main_packages' });
        if (!config) {
            config = await PackageConfig.create({ configKey: 'main_packages' });
        }
        return JSON.parse(JSON.stringify(config));
    } catch (e: any) {
        console.error('Get package config error:', e);
        return { error: e.message };
    }
}

export async function updatePackageConfig(data: any) {
    try {
        await dbConnect();

        const updateData = { ...data };
        delete updateData._id;
        delete updateData.configKey;

        const config = await PackageConfig.findOneAndUpdate(
            { configKey: 'main_packages' },
            { $set: updateData },
            { new: true, upsert: true }
        );

        revalidatePath('/admin/marketing');
        return { success: true, config: JSON.parse(JSON.stringify(config)) };
    } catch (e: any) {
        console.error('Update package config error:', e);
        return { success: false, error: e.message };
    }
}

export async function getAllShopPotentials() {
    try {
        await dbConnect();

        // @ts-ignore
        const Product = (await import('../../../models/Product')).default;
        // @ts-ignore
        const StoreProduct = (await import('../../../models/StoreProduct')).default;

        const products = await Product.find({}).select('displayName productKey packages').lean();
        const storeProducts = await StoreProduct.find({}).select('name _id allowCreditPurchase').lean();

        const potentials = [
            ...products.map((p: any) => ({
                id: p._id.toString(),
                name: p.displayName,
                type: 'product',
                key: p.productKey,
                hasCredits: Object.values(p.packages || {}).some((pkg: any) => pkg.credits > 0)
            })),
            ...storeProducts.map((sp: any) => ({
                id: sp._id.toString(),
                name: sp.name,
                type: 'store',
                hasCredits: sp.allowCreditPurchase
            }))
        ];

        return JSON.parse(JSON.stringify(potentials));
    } catch (e) {
        console.error('Error fetching potentials:', e);
        return [];
    }
}

