import cron from "node-cron";
import News from "../models/News.js";

console.log("✅ publishScheduledNews.js loaded");

cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();

    console.log("✅ CRON RUNNING");
    console.log("NOW:", now);

    const result = await News.updateMany(
      {
        type: 3,
        scheduledAt: {
          $ne: null,
          $lte: now,
        },
      },
      {
        $set: {
          type: 1,
          isScheduled: false,
          publishedAt: now,
        },
      }
    );

    console.log("Found scheduled news:", result.matchedCount);
    console.log("Published:", result.modifiedCount);

    if (result.modifiedCount > 0) {
      console.log(
        "Published At:",
        now.toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour12: true,
        })
      );
    }
  } catch (err) {
    console.error("Cron Error:", err);
  }
});
