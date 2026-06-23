import cron from "node-cron";
import Business from "../models/Business.js";
import User from "../models/User.js";
import sendEmail from "./sendEmail.js";

// Run every day at midnight
cron.schedule("0 0 * * *", async () => {
  console.log("Running daily subscription check...");
  
  try {
    const now = new Date();
    
    // 1. Deactivate expired domains
    const expiredBusinesses = await Business.find({
      isLive: true,
      planExpiresAt: { $lt: now }
    });

    for (let business of expiredBusinesses) {
      business.isLive = false;
      business.paymentStatus = 'unpaid';
      business.planName = 'free';
      await business.save();

      const user = await User.findById(business.userId);
      if (user) {
         await sendEmail(
           user.email,
           "Domain Expiration Notice - Gotech",
           `Hi ${user.name},\n\nYour website domain (${business.domainName}) subscription has expired. Your site is no longer live.\n\nPlease log in and renew your subscription to reactivate your site.\n\nThank you,\nGotech Team`
         );
      }
    }
    
    // 2. Send renewal reminder for domains expiring in 7 days
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(now.getDate() + 7);
    
    const reminderStart = new Date(sevenDaysFromNow);
    reminderStart.setHours(0, 0, 0, 0);
    const reminderEnd = new Date(sevenDaysFromNow);
    reminderEnd.setHours(23, 59, 59, 999);

    const expiringSoon = await Business.find({
      isLive: true,
      planExpiresAt: { $gte: reminderStart, $lte: reminderEnd }
    });

    for (let business of expiringSoon) {
      const user = await User.findById(business.userId);
      if (user) {
         await sendEmail(
           user.email,
           "Action Required: Domain Expiring Soon - Gotech",
           `Hi ${user.name},\n\nYour website domain (${business.domainName}) will expire in 7 days (on ${business.planExpiresAt.toDateString()}).\n\nPlease log in and renew your subscription to ensure your site remains live.\n\nThank you,\nGotech Team`
         );
      }
    }
    console.log(`Cron Check Completed: ${expiredBusinesses.length} expired, ${expiringSoon.length} reminders sent.`);
  } catch (error) {
    console.error("Cron job error:", error);
  }
});
