/**
 * Run with: npm run seed
 * Creates one account per role so you can log in and test immediately.
 * Safe to re-run - skips any account that already exists.
 */
const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const connectDB = require("../config/db");
const User = require("../models/User");

const demoUsers = [
  { name: "Sravan Kumar", email: "sravan.kumar@vaapenergy.com", password: "Admin@123", role: "admin", department: "IT", isApproved: true },
  { name: "Ravi Sankar", email: "ravisankar@vaapenergy.com", password: "Hr@12345", role: "hr", department: "Human Resources", isApproved: true },
  { name: "Ops Manager", email: "manager@vaapenergy.com", password: "Manager@123", role: "manager", department: "Operations", isApproved: true },
  { name: "Demo Employee", email: "employee@vaapenergy.com", password: "Employee@123", role: "employee", department: "Engineering", employeeId: "EMP-1001", isApproved: true },
];

(async () => {
  await connectDB();

  for (const u of demoUsers) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`Skipping (already exists): ${u.email}`);
      continue;
    }
    await User.create(u);
    console.log(`Created ${u.role}: ${u.email} / ${u.password}`);
  }

  console.log("\nSeed complete. You can now log in with any of the accounts above.");
  process.exit(0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
