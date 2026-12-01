const mongoose = require('mongoose');

const nearbyPlaceSchema = new mongoose.Schema({
  id: String,
  name: String,
  category: String,
  address: String,
  distance: String,
  rating: { type: Number, default: 4.7 },
  coordinates: {
    lat: Number,
    lon: Number
  },
  color: { type: String, default: '#38BDF8' }
}, { _id: false });

const destinationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  country: { type: String, required: true },
  region: { type: String, enum: ['India', 'International'], default: 'India' },
  category: { type: String, required: true },
  coordinates: {
    lat: { type: Number, required: true },
    lon: { type: Number, required: true }
  },
  image: { type: String, required: true },
  description: { type: String, required: true },
  weatherCondition: { type: String, default: 'Clear' },
  temp: { type: Number, default: 22 },
  humidity: { type: Number, default: 50 },
  windSpeed: { type: Number, default: 3.5 },
  precipitationProb: { type: Number, default: 10 },
  nearbyPlaces: [nearbyPlaceSchema]
}, {
  timestamps: true
});

module.exports = mongoose.model('Destination', destinationSchema);
