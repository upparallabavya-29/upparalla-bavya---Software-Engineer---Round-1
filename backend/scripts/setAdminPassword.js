// Replaces the password of an existing admin with ADMIN_PASSWORD. Changes nothing else.
// Usage: set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD, then run: npm run set-admin-password
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const { readPassword, getAdminEmail } = require('../config/starterUsers');

const setAdminPassword = async () => {
  try {
    const password = readPassword('ADMIN_PASSWORD');
    if (!password) throw new Error('Set ADMIN_PASSWORD first');
    if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI first');

    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    const email = getAdminEmail();
    const admin = await User.findOne({ email, role: 'Admin' });
    if (!admin) throw new Error(`No admin account found for ${email}`);

    admin.password = password;
    await admin.save();
    console.log(`Password updated for ${email}`);
  } catch (error) {
    console.error(`Password not changed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

setAdminPassword();
