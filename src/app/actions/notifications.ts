'use server'

import dbConnect from '../../lib/db-connect';
// @ts-ignore
import NotificationSetting from '../../../models/NotificationSetting';

export async function getLiveNotifications() {
    try {
        await dbConnect();
        const settings = await NotificationSetting.findOne() || {
            enabled: true,
            mode: 'fake',
            fakeMessages: [
                "System scan completed in {city}.",
                "New forensic report generated for {city} region.",
                "Security integrity verified for system in {city}."
            ],
            cities: ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad"],
            interval: 30,
            displayDuration: 5
        };

        if (!settings.enabled) return [];

        let notifications: any[] = [];

        // Generate Simulated System Alerts
        const fakeCount = 5;
        for (let i = 0; i < fakeCount; i++) {
            const randomCity = settings.cities[Math.floor(Math.random() * settings.cities.length)];
            const randomMsgTemplate = settings.fakeMessages[Math.floor(Math.random() * settings.fakeMessages.length)] || "System alert in {city}";

            const message = randomMsgTemplate
                .replace('{city}', randomCity);

            notifications.push({
                id: `sys-${Math.random().toString(36).substr(2, 9)}`,
                message,
                time: new Date(),
                type: 'fake'
            });
        }

        return notifications.sort(() => Math.random() - 0.5);

    } catch (e) {
        console.error("Failed to fetch live notifications:", e);
        return [];
    }
}
