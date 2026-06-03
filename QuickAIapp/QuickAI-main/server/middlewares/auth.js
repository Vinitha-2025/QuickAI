import { clerkClient } from "@clerk/express";

export const auth = async (req, res, next) => {
  try {
    const authData = req.auth(); // ALWAYS call it as a function

    if (!authData || !authData.userId) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    const { userId, has } = authData;

    const hasPremiumPlan = await has({ plan: "premium" });

    const user = await clerkClient.users.getUser(userId);

    let free_usage = user.privateMetadata?.free_usage || 0;

    req.free_usage = free_usage;
    req.plan = hasPremiumPlan ? "premium" : "free";

    next();
  } catch (error) {
    console.log("Auth error:", error.message);
    res.json({ success: false, message: error.message });
  }
};
