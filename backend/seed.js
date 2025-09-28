require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_booking';
const { Schema } = mongoose;

const userSchema = new Schema({ email: String, password: String, name: String, role: String });
const eventSchema = new Schema({ title: String, description: String, date: Date, venue: String, location: String, price: Number, seats: Number });

const User = mongoose.model('User', userSchema);
const Event = mongoose.model('Event', eventSchema);

async function main() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const pass = await bcrypt.hash('password', 8);
  await User.updateOne({ email: 'admin@example.com' }, { email: 'admin@example.com', password: pass, role: 'admin' }, { upsert: true });
  const now = new Date();
  await Event.updateOne({ title: 'Moonlight Concert' }, { $set: { title: 'Moonlight Concert', description: 'A lovely night of music. Join us for an unforgettable evening under the stars.', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 10), venue: 'Luna Hall', location: 'NYC', price: 50, seats: 100 } }, { upsert: true });
  await Event.updateOne({ title: 'Stargazing Night' }, { $set: { title: 'Stargazing Night', description: 'Observe the stars. Join us for a night of celestial wonders.', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 12), venue: 'Observatory', location: 'LA', price: 20, seats: 25 } }, { upsert: true });
  await Event.updateOne({ title: 'Solar Eclipse Viewing' }, { $set: { title: 'Solar Eclipse Viewing', description: 'Experience the awe of a solar eclipse. Join us for a safe and guided viewing experience.', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 15), venue: 'City Park', location: 'Chicago', price: 15, seats: 50 } }, { upsert: true });
  await Event.updateOne({ title: 'Lunar New Year Festival' }, { $set: { title: 'Lunar New Year Festival', description: 'Celebrate the Lunar New Year with us! Enjoy traditional performances, food, and festivities.', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 20), venue: 'Cultural Center', location: 'San Francisco', price: 30, seats: 200 } }, { upsert: true });
  await Event.updateOne({ title: 'Meteor Shower Watch' }, { $set: { title: 'Meteor Shower Watch', description: 'Watch the skies light up with a spectacular meteor shower. Bring your blankets and enjoy the show.', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 25), venue: 'Hilltop', location: 'Denver', price: 10, seats: 40 } }, { upsert: true });
  console.log('Seed complete');
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
