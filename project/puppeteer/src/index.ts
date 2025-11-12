import dotenv from "dotenv";
import { setTimeout } from "node:timers/promises";
import { launchSinglePage } from './browser/browser';

const TIMEZONE = "Asia/Singapore";

const isProduction = process.env.ENVIRONMENT === "production";
if (!isProduction) {
    dotenv.config();
}

async function main() {
    console.log(`🌱 Starting web scraping automation... Environment: ${isProduction ? 'PRODUCTION' : 'DEVELOPMENT'}`);

    const { browser, page } = await launchSinglePage(isProduction);

    await setTimeout(3000);

    await browser.close();
}

export const handler = async () => {
    await main();
    const response = {
        statusCode: 200,
        body: JSON.stringify('✅ Web scraping automation completed'),
    };
    return response;
};

if (!isProduction) {
    main()
}