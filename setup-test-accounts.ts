import "dotenv/config";
import mongoose from "mongoose";
import { User } from "./server/models/User";
import { Team } from "./server/models/Team";
import { hashPassword } from "./server/lib/auth";

const MONGODB_URI = process.env.MONGODB_URI;

async function setupTestAccounts() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI as string);
    console.log("Connected!");

    // Clear existing data
    console.log("Clearing existing users and teams...");
    await User.deleteMany({});
    await Team.deleteMany({});

    // Create admin user first (without team)
    console.log("Creating admin user...");
    const adminPassword = await hashPassword("1234");
    const adminUser = new User({
      name: "Hammad Soomro",
      email: "hammadsoomro810@gmail.com",
      password: adminPassword,
      teamId: new mongoose.Types.ObjectId(),
      role: "admin",
      contacts: [],
    });
    await adminUser.save();
    console.log("Admin user created:", adminUser.email);

    // Create team with admin
    console.log("Creating team...");
    const team = new Team({
      name: "Test Team",
      adminId: adminUser._id,
      members: [adminUser._id],
    });
    await team.save();
    console.log("Team created:", team._id);

    // Update admin user with correct team ID
    adminUser.teamId = team._id;
    await adminUser.save();

    // Create member user
    console.log("Creating member user...");
    const memberPassword = await hashPassword("1234");
    const memberUser = new User({
      name: "Hammad Member",
      email: "hammad@gmail.com",
      password: memberPassword,
      teamId: team._id,
      role: "member",
      contacts: [],
    });
    await memberUser.save();
    console.log("Member user created:", memberUser.email);

    // Update team with member
    team.members.push(memberUser._id);
    await team.save();
    console.log("Team updated with member");

    console.log("\n✅ Setup complete!");
    console.log("\nTest Accounts:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Admin:");
    console.log("  Email: hammadsoomro810@gmail.com");
    console.log("  Password: 1234");
    console.log("  Role: admin");
    console.log("\nMember:");
    console.log("  Email: hammad@gmail.com");
    console.log("  Password: 1234");
    console.log("  Role: member");
    console.log("  Team ID:", team._id.toString());
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Setup error:", error);
    process.exit(1);
  }
}

setupTestAccounts();
