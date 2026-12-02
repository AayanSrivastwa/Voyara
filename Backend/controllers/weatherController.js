const axios = require('axios');
const mongoose = require('mongoose');
const Destination = require('../models/Destination');
const { getDBStatus } = require('../config/db');

const SEED_DESTINATIONS = [
  {
    id: 'dest_1',
    name: 'Manali',
    country: 'India',
    region: 'India',
    category: 'Mountains',
    coordinates: { lat: 32.2432, lon: 77.1892 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Solang_Valley%2C_Manali.jpg/1280px-Solang_Valley%2C_Manali.jpg',
    description: 'Snow-capped Himalayan valleys, pine forests, Solang adventure slopes, and Old Manali cafés.',
    weatherCondition: 'Clear',
    temp: 14,
    humidity: 46,
    windSpeed: 3.1,
    precipitationProb: 10,
    nearbyPlaces: [
      { id: 'm1', name: 'Solang Valley', category: 'Adventure', address: 'Solang, Himachal Pradesh', distance: '12 km', rating: 4.8, coordinates: { lat: 32.3167, lon: 77.1578 }, color: '#10b981' },
      { id: 'm2', name: 'Hadimba Devi Temple', category: 'Heritage', address: 'Dhungri, Manali', distance: '2.1 km', rating: 4.7, coordinates: { lat: 32.2483, lon: 77.1705 }, color: '#10b981' },
      { id: 'm3', name: 'Jogini Waterfall', category: 'Nature', address: 'Vashisht Village', distance: '4.5 km', rating: 4.8, coordinates: { lat: 32.2755, lon: 77.1912 }, color: '#10b981' },
      { id: 'm4', name: 'Manu Temple', category: 'Heritage', address: 'Old Manali', distance: '2.8 km', rating: 4.7, coordinates: { lat: 32.2591, lon: 77.1740 }, color: '#10b981' },
      { id: 'm5', name: 'Cafe 1947', category: 'Food', address: 'Old Manali', distance: '1.8 km', rating: 4.6, coordinates: { lat: 32.2575, lon: 77.1775 }, color: '#f59e0b' },
      { id: 'm6', name: 'Johnson’s Cafe & Restaurant', category: 'Food', address: 'Circuit House Rd', distance: '0.9 km', rating: 4.7, coordinates: { lat: 32.2450, lon: 77.1870 }, color: '#f59e0b' },
      { id: 'm7', name: 'The Lazy Dog Lounge', category: 'Food', address: 'Manu Temple Rd', distance: '2.0 km', rating: 4.6, coordinates: { lat: 32.2564, lon: 77.1795 }, color: '#f59e0b' },
      { id: 'm8', name: 'The Himalayan Resort', category: 'Accommodation', address: 'Hadimba Road, Manali', distance: '1.2 km', rating: 4.8, coordinates: { lat: 32.2490, lon: 77.1780 }, color: '#3b82f6' },
      { id: 'm9', name: 'Span Resort & Spa', category: 'Accommodation', address: 'Kullu-Manali Hwy', distance: '11 km', rating: 4.8, coordinates: { lat: 32.1645, lon: 77.1592 }, color: '#3b82f6' },
      { id: 'm10', name: 'Zostel Old Manali', category: 'Accommodation', address: 'Manu Temple Rd', distance: '2.3 km', rating: 4.7, coordinates: { lat: 32.2582, lon: 77.1762 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_2',
    name: 'Goa',
    country: 'India',
    region: 'India',
    category: 'Beaches',
    coordinates: { lat: 15.4909, lon: 73.8278 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Baga_Beach_25012016.jpg/1280px-Baga_Beach_25012016.jpg',
    description: 'Sun-drenched coastline, Portuguese-era forts, Fontainhas Latin Quarter, and vibrant beach shacks.',
    weatherCondition: 'Clear',
    temp: 30,
    humidity: 70,
    windSpeed: 4.4,
    precipitationProb: 15,
    nearbyPlaces: [
      { id: 'g1', name: 'Fort Aguada', category: 'Heritage', address: 'Sinquerim, North Goa', distance: '8.5 km', rating: 4.6, coordinates: { lat: 15.4925, lon: 73.7736 }, color: '#10b981' },
      { id: 'g2', name: 'Basilica of Bom Jesus', category: 'Heritage', address: 'Old Goa', distance: '9.2 km', rating: 4.8, coordinates: { lat: 15.5009, lon: 73.9116 }, color: '#10b981' },
      { id: 'g3', name: 'Fontainhas Latin Quarter', category: 'Heritage', address: 'Panaji', distance: '1.1 km', rating: 4.7, coordinates: { lat: 15.4952, lon: 73.8312 }, color: '#10b981' },
      { id: 'g4', name: 'Chapora Fort Sunset Point', category: 'Adventure', address: 'Vagator, North Goa', distance: '15 km', rating: 4.7, coordinates: { lat: 15.6056, lon: 73.7366 }, color: '#10b981' },
      { id: 'g5', name: 'Artjuna Garden Cafe', category: 'Food', address: 'Anjuna, Goa', distance: '14 km', rating: 4.7, coordinates: { lat: 15.5812, lon: 73.7441 }, color: '#f59e0b' },
      { id: 'g6', name: 'Fisherman’s Wharf', category: 'Food', address: 'Panaji', distance: '1.3 km', rating: 4.6, coordinates: { lat: 15.4989, lon: 73.8295 }, color: '#f59e0b' },
      { id: 'g7', name: 'Thalassa Greek Taverna', category: 'Food', address: 'Siolim, Goa', distance: '17 km', rating: 4.7, coordinates: { lat: 15.6164, lon: 73.7532 }, color: '#f59e0b' },
      { id: 'g8', name: 'Taj Fort Aguada Resort', category: 'Accommodation', address: 'Sinquerim Beach', distance: '8.8 km', rating: 4.9, coordinates: { lat: 15.4956, lon: 73.7675 }, color: '#3b82f6' },
      { id: 'g9', name: 'W Goa Vagator', category: 'Accommodation', address: 'Vagator Beach', distance: '16 km', rating: 4.8, coordinates: { lat: 15.6026, lon: 73.7339 }, color: '#3b82f6' },
      { id: 'g10', name: 'Vivanta Goa Panaji', category: 'Accommodation', address: 'DB Marg, Panaji', distance: '0.8 km', rating: 4.7, coordinates: { lat: 15.4931, lon: 73.8211 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_3',
    name: 'Jaipur',
    country: 'India',
    region: 'India',
    category: 'Heritage',
    coordinates: { lat: 26.9124, lon: 75.7873 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/1280px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg',
    description: 'The Pink City of royal palaces, Amer Fort, bustling bazaars, and Rajasthani hospitality.',
    weatherCondition: 'Clear',
    temp: 26,
    humidity: 36,
    windSpeed: 2.7,
    precipitationProb: 5,
    nearbyPlaces: [
      { id: 'j1', name: 'Hawa Mahal', category: 'Heritage', address: 'Badi Choupad, Jaipur', distance: '3.2 km', rating: 4.8, coordinates: { lat: 26.9239, lon: 75.8267 }, color: '#10b981' },
      { id: 'j2', name: 'Amer Fort', category: 'Heritage', address: 'Devisinghpura, Amer', distance: '11 km', rating: 4.9, coordinates: { lat: 26.9855, lon: 75.8513 }, color: '#10b981' },
      { id: 'j3', name: 'Nahargarh Fort', category: 'Heritage', address: 'Krishna Nagar', distance: '6.5 km', rating: 4.8, coordinates: { lat: 26.9373, lon: 75.8155 }, color: '#10b981' },
      { id: 'j4', name: 'Jantar Mantar Observatory', category: 'Heritage', address: 'Gangori Bazaar', distance: '3.0 km', rating: 4.7, coordinates: { lat: 26.9248, lon: 75.8246 }, color: '#10b981' },
      { id: 'j5', name: 'Tapri Central', category: 'Food', address: 'C-Scheme, Jaipur', distance: '1.5 km', rating: 4.7, coordinates: { lat: 26.9048, lon: 75.7955 }, color: '#f59e0b' },
      { id: 'j6', name: 'Bar Palladio', category: 'Food', address: 'Narain Niwas Palace', distance: '3.0 km', rating: 4.6, coordinates: { lat: 26.8998, lon: 75.8124 }, color: '#f59e0b' },
      { id: 'j7', name: 'Laxmi Mishthan Bhandar (LMB)', category: 'Food', address: 'Johari Bazar', distance: '2.9 km', rating: 4.5, coordinates: { lat: 26.9195, lon: 75.8251 }, color: '#f59e0b' },
      { id: 'j8', name: 'Rambagh Palace', category: 'Accommodation', address: 'Bhawani Singh Rd', distance: '2.5 km', rating: 4.9, coordinates: { lat: 26.8981, lon: 75.8082 }, color: '#3b82f6' },
      { id: 'j9', name: 'Jai Mahal Palace', category: 'Accommodation', address: 'Jacob Rd, Civil Lines', distance: '1.4 km', rating: 4.8, coordinates: { lat: 26.9102, lon: 75.7834 }, color: '#3b82f6' },
      { id: 'j10', name: 'Samode Haveli', category: 'Accommodation', address: 'Gangapole, Jaipur', distance: '4.1 km', rating: 4.8, coordinates: { lat: 26.9322, lon: 75.8345 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_4',
    name: 'Leh-Ladakh',
    country: 'India',
    region: 'India',
    category: 'Adventure',
    coordinates: { lat: 34.1526, lon: 77.5771 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Pangong_Tso_2.jpg/1280px-Pangong_Tso_2.jpg',
    description: 'High-altitude Himalayan passes, crystal-clear Pangong Lake, and ancient Buddhist monasteries.',
    weatherCondition: 'Clouds',
    temp: 6,
    humidity: 30,
    windSpeed: 5.8,
    precipitationProb: 20,
    nearbyPlaces: [
      { id: 'l1', name: 'Shanti Stupa', category: 'Heritage', address: 'Chanspa, Leh', distance: '2.6 km', rating: 4.9, coordinates: { lat: 34.1732, lon: 77.5750 }, color: '#10b981' },
      { id: 'l2', name: 'Leh Royal Palace', category: 'Heritage', address: 'Old Town, Leh', distance: '1.4 km', rating: 4.7, coordinates: { lat: 34.1658, lon: 77.5867 }, color: '#10b981' },
      { id: 'l3', name: 'Hall of Fame Museum', category: 'Heritage', address: 'Leh-Kargil Hwy', distance: '4.1 km', rating: 4.9, coordinates: { lat: 34.1422, lon: 77.5433 }, color: '#10b981' },
      { id: 'l4', name: 'Thiksey Monastery', category: 'Heritage', address: 'Thiksey, Ladakh', distance: '18 km', rating: 4.9, coordinates: { lat: 34.0558, lon: 77.6667 }, color: '#10b981' },
      { id: 'l5', name: 'Bon Appetit Leh', category: 'Food', address: 'Changspa Rd', distance: '1.8 km', rating: 4.6, coordinates: { lat: 34.1670, lon: 77.5820 }, color: '#f59e0b' },
      { id: 'l6', name: 'Tibetan Kitchen', category: 'Food', address: 'Fort Rd, Leh', distance: '1.1 km', rating: 4.6, coordinates: { lat: 34.1628, lon: 77.5835 }, color: '#f59e0b' },
      { id: 'l7', name: 'Brazil Cafe Leh', category: 'Food', address: 'Main Bazaar', distance: '1.2 km', rating: 4.5, coordinates: { lat: 34.1642, lon: 77.5844 }, color: '#f59e0b' },
      { id: 'l8', name: 'The Grand Dragon Ladakh', category: 'Accommodation', address: 'Old Road, Leh', distance: '1.1 km', rating: 4.8, coordinates: { lat: 34.1566, lon: 77.5786 }, color: '#3b82f6' },
      { id: 'l9', name: 'Nimmu House Ladakh', category: 'Accommodation', address: 'Nimmu Village', distance: '31 km', rating: 4.8, coordinates: { lat: 34.1945, lon: 77.3389 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_5',
    name: 'Munnar',
    country: 'India',
    region: 'India',
    category: 'Nature',
    coordinates: { lat: 10.0889, lon: 77.0595 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Munnar_-_Tea_Plantations.jpg/1280px-Munnar_-_Tea_Plantations.jpg',
    description: 'Emerald tea plantations, misty Western Ghats peaks, and serene monsoon waterfalls.',
    weatherCondition: 'Rain',
    temp: 18,
    humidity: 85,
    windSpeed: 3.6,
    precipitationProb: 78,
    nearbyPlaces: [
      { id: 'mu1', name: 'Eravikulam National Park', category: 'Nature', address: 'Munnar, Kerala', distance: '13 km', rating: 4.8, coordinates: { lat: 10.1976, lon: 77.0545 }, color: '#10b981' },
      { id: 'mu2', name: 'Tata Tea Museum', category: 'Heritage', address: 'Nallathanni Estate', distance: '1.9 km', rating: 4.6, coordinates: { lat: 10.0977, lon: 77.0630 }, color: '#10b981' },
      { id: 'mu3', name: 'Mattupetty Dam', category: 'Nature', address: 'Mattupetty, Munnar', distance: '11 km', rating: 4.7, coordinates: { lat: 10.1061, lon: 77.1235 }, color: '#10b981' },
      { id: 'mu4', name: 'Attukad Waterfalls', category: 'Nature', address: 'Pallivasal, Munnar', distance: '6.2 km', rating: 4.7, coordinates: { lat: 10.0435, lon: 77.0642 }, color: '#10b981' },
      { id: 'mu5', name: 'Rapsy Restaurant', category: 'Food', address: 'Munnar Market', distance: '0.6 km', rating: 4.5, coordinates: { lat: 10.0880, lon: 77.0605 }, color: '#f59e0b' },
      { id: 'mu6', name: 'Tea Tales Cafe', category: 'Food', address: 'Colony Rd, Munnar', distance: '0.9 km', rating: 4.6, coordinates: { lat: 10.0899, lon: 77.0582 }, color: '#f59e0b' },
      { id: 'mu7', name: 'Saravana Bhavan Munnar', category: 'Food', address: 'GH Road, Munnar', distance: '0.5 km', rating: 4.4, coordinates: { lat: 10.0871, lon: 77.0612 }, color: '#f59e0b' },
      { id: 'mu8', name: 'Blanket Hotel & Spa', category: 'Accommodation', address: 'Attukad Waterfalls Rd', distance: '5.5 km', rating: 4.8, coordinates: { lat: 10.0448, lon: 77.0652 }, color: '#3b82f6' },
      { id: 'mu9', name: 'Fragrant Nature Munnar', category: 'Accommodation', address: 'Bison Valley Rd', distance: '7.8 km', rating: 4.8, coordinates: { lat: 10.0385, lon: 77.0522 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_6',
    name: 'Gulmarg',
    country: 'India',
    region: 'India',
    category: 'Mountains',
    coordinates: { lat: 34.0484, lon: 74.3805 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Gondola_down_to_Gulmarg.jpg/1280px-Gondola_down_to_Gulmarg.jpg',
    description: 'Kashmir’s premier winter wonderland with the Gondola cable car and powder snow slopes.',
    weatherCondition: 'Snow',
    temp: -3,
    humidity: 76,
    windSpeed: 4.9,
    precipitationProb: 65,
    nearbyPlaces: [
      { id: 'gu1', name: 'Gulmarg Gondola Phase 1', category: 'Adventure', address: 'Gulmarg, J&K', distance: '0.8 km', rating: 4.9, coordinates: { lat: 34.0462, lon: 74.3812 }, color: '#10b981' },
      { id: 'gu2', name: 'Apharwat Peak', category: 'Nature', address: 'Apharwat Ridge', distance: '5.4 km', rating: 4.9, coordinates: { lat: 34.0285, lon: 74.3652 }, color: '#10b981' },
      { id: 'gu3', name: 'St. Mary’s Church', category: 'Heritage', address: 'Gulmarg Meadow', distance: '1.2 km', rating: 4.7, coordinates: { lat: 34.0512, lon: 74.3878 }, color: '#10b981' },
      { id: 'gu4', name: 'Maharani Temple', category: 'Heritage', address: 'Gulmarg Bowl', distance: '1.4 km', rating: 4.8, coordinates: { lat: 34.0528, lon: 74.3895 }, color: '#10b981' },
      { id: 'gu5', name: 'Bakshi Restaurant', category: 'Food', address: 'Main Market, Gulmarg', distance: '0.7 km', rating: 4.5, coordinates: { lat: 34.0491, lon: 74.3845 }, color: '#f59e0b' },
      { id: 'gu6', name: 'Highlands Park Cafe', category: 'Food', address: 'Church Rd, Gulmarg', distance: '1.1 km', rating: 4.6, coordinates: { lat: 34.0521, lon: 74.3860 }, color: '#f59e0b' },
      { id: 'gu7', name: 'Cloves Kashmiri Bistro', category: 'Food', address: 'Hotel Khyber Rd', distance: '0.6 km', rating: 4.7, coordinates: { lat: 34.0458, lon: 74.3828 }, color: '#f59e0b' },
      { id: 'gu8', name: 'The Khyber Himalayan Resort', category: 'Accommodation', address: 'Gulmarg', distance: '0.6 km', rating: 4.9, coordinates: { lat: 34.0451, lon: 74.3834 }, color: '#3b82f6' },
      { id: 'gu9', name: 'Vintage Gulmarg', category: 'Accommodation', address: 'Circular Rd', distance: '1.5 km', rating: 4.6, coordinates: { lat: 34.0544, lon: 74.3910 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_7',
    name: 'Rishikesh',
    country: 'India',
    region: 'India',
    category: 'Adventure',
    coordinates: { lat: 30.0869, lon: 78.2676 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Laxman_Jhula%2C_Rishikesh%2C_Uttarkhand%2C_India.jpg/1280px-Laxman_Jhula%2C_Rishikesh%2C_Uttarkhand%2C_India.jpg',
    description: 'Himalayan foothills, iconic Lakshman Jhula suspension bridge, white-water rafting, and Ganga Aarti.',
    weatherCondition: 'Clear',
    temp: 22,
    humidity: 52,
    windSpeed: 2.4,
    precipitationProb: 10,
    nearbyPlaces: [
      { id: 'r1', name: 'Lakshman Jhula', category: 'Heritage', address: 'Tapovan, Rishikesh', distance: '4.1 km', rating: 4.8, coordinates: { lat: 30.1260, lon: 78.3292 }, color: '#10b981' },
      { id: 'r2', name: 'Triveni Ghat', category: 'Heritage', address: 'Rishikesh Town', distance: '1.9 km', rating: 4.8, coordinates: { lat: 30.1033, lon: 78.2948 }, color: '#10b981' },
      { id: 'r3', name: 'Beatles Ashram (Chaurasi Kutia)', category: 'Heritage', address: 'Swarg Ashram', distance: '3.5 km', rating: 4.7, coordinates: { lat: 30.1118, lon: 78.3168 }, color: '#10b981' },
      { id: 'r4', name: 'Neer Garh Waterfall', category: 'Nature', address: 'Badrinath Hwy', distance: '6.5 km', rating: 4.7, coordinates: { lat: 30.1435, lon: 78.3382 }, color: '#10b981' },
      { id: 'r5', name: 'Little Buddha Cafe', category: 'Food', address: 'Laxman Jhula Rd', distance: '4.2 km', rating: 4.6, coordinates: { lat: 30.1245, lon: 78.3280 }, color: '#f59e0b' },
      { id: 'r6', name: 'Chotiwala Restaurant', category: 'Food', address: 'Ram Jhula', distance: '3.2 km', rating: 4.5, coordinates: { lat: 30.1188, lon: 78.3150 }, color: '#f59e0b' },
      { id: 'r7', name: 'Freedom Cafe', category: 'Food', address: 'Riverfront, Lakshman Jhula', distance: '4.3 km', rating: 4.6, coordinates: { lat: 30.1255, lon: 78.3298 }, color: '#f59e0b' },
      { id: 'r8', name: 'Aloha On The Ganges', category: 'Accommodation', address: 'Tapovan', distance: '4.8 km', rating: 4.7, coordinates: { lat: 30.1302, lon: 78.3220 }, color: '#3b82f6' },
      { id: 'r9', name: 'Taj Rishikesh Resort & Spa', category: 'Accommodation', address: 'Singthali', distance: '19 km', rating: 4.9, coordinates: { lat: 30.1221, lon: 78.4425 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_8',
    name: 'Udaipur',
    country: 'India',
    region: 'India',
    category: 'Heritage',
    coordinates: { lat: 24.5854, lon: 73.7125 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/City_Palace_Udaipur_Rajasthan_India.JPG/1280px-City_Palace_Udaipur_Rajasthan_India.JPG',
    description: 'The City of Lakes featuring marble palaces, boat rides on Lake Pichola, and Aravalli hills.',
    weatherCondition: 'Clear',
    temp: 24,
    humidity: 41,
    windSpeed: 2.9,
    precipitationProb: 5,
    nearbyPlaces: [
      { id: 'u1', name: 'City Palace Udaipur', category: 'Heritage', address: 'Old City, Udaipur', distance: '1.5 km', rating: 4.9, coordinates: { lat: 24.5764, lon: 73.6835 }, color: '#10b981' },
      { id: 'u2', name: 'Lake Pichola Boat Pier', category: 'Nature', address: 'Bansi Ghat', distance: '1.8 km', rating: 4.8, coordinates: { lat: 24.5721, lon: 73.6790 }, color: '#10b981' },
      { id: 'u3', name: 'Sajjangarh Monsoon Palace', category: 'Heritage', address: 'Bansdara Peak', distance: '6.5 km', rating: 4.7, coordinates: { lat: 24.5936, lon: 73.6384 }, color: '#10b981' },
      { id: 'u4', name: 'Saheliyon-ki-Bari', category: 'Heritage', address: 'Panchwati, Udaipur', distance: '2.9 km', rating: 4.6, coordinates: { lat: 24.6028, lon: 73.6852 }, color: '#10b981' },
      { id: 'u5', name: 'Ambrai Restaurant', category: 'Food', address: 'Hanuman Ghat', distance: '2.1 km', rating: 4.7, coordinates: { lat: 24.5792, lon: 73.6794 }, color: '#f59e0b' },
      { id: 'u6', name: 'Jheel’s Ginger Coffee Bar', category: 'Food', address: 'Gangaur Ghat', distance: '1.6 km', rating: 4.6, coordinates: { lat: 24.5801, lon: 73.6812 }, color: '#f59e0b' },
      { id: 'u7', name: 'Upre by 1559 AD', category: 'Food', address: 'Lake Pichola', distance: '2.0 km', rating: 4.7, coordinates: { lat: 24.5798, lon: 73.6788 }, color: '#f59e0b' },
      { id: 'u8', name: 'Taj Lake Palace', category: 'Accommodation', address: 'Pichola Lake', distance: '2.2 km', rating: 4.9, coordinates: { lat: 24.5754, lon: 73.6800 }, color: '#3b82f6' },
      { id: 'u9', name: 'The Oberoi Udaivilas', category: 'Accommodation', address: 'Haridasji Ki Magri', distance: '2.8 km', rating: 4.9, coordinates: { lat: 24.5775, lon: 73.6725 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_9',
    name: 'Cherrapunji',
    country: 'India',
    region: 'India',
    category: 'Nature',
    coordinates: { lat: 25.2702, lon: 91.7323 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/NohKaLikai_Falls_V2_Wiki.jpg/1280px-NohKaLikai_Falls_V2_Wiki.jpg',
    description: 'Meghalaya’s dramatic misty canyons, living root bridges, and thundering Nohkalikai Falls.',
    weatherCondition: 'Thunderstorm',
    temp: 19,
    humidity: 88,
    windSpeed: 6.4,
    precipitationProb: 90,
    nearbyPlaces: [
      { id: 'ch1', name: 'Nohkalikai Falls', category: 'Nature', address: 'Sohra, Meghalaya', distance: '5.2 km', rating: 4.9, coordinates: { lat: 25.2756, lon: 91.6869 }, color: '#10b981' },
      { id: 'ch2', name: 'Double Decker Living Root Bridge', category: 'Adventure', address: 'Nongriat Village', distance: '9.5 km', rating: 4.9, coordinates: { lat: 25.2514, lon: 91.6716 }, color: '#10b981' },
      { id: 'ch3', name: 'Mawsmai Cave', category: 'Adventure', address: 'Sohra', distance: '4.1 km', rating: 4.6, coordinates: { lat: 25.2442, lon: 91.7243 }, color: '#10b981' },
      { id: 'ch4', name: 'Seven Sisters Falls', category: 'Nature', address: 'Mawsmai, Sohra', distance: '4.6 km', rating: 4.8, coordinates: { lat: 25.2362, lon: 91.7145 }, color: '#10b981' },
      { id: 'ch5', name: 'Orange Roots Restaurant', category: 'Food', address: 'Sohra Main Rd', distance: '1.2 km', rating: 4.5, coordinates: { lat: 25.2720, lon: 91.7290 }, color: '#f59e0b' },
      { id: 'ch6', name: 'Avadale Cafe Sohra', category: 'Food', address: 'Cherrapunji', distance: '1.8 km', rating: 4.4, coordinates: { lat: 25.2680, lon: 91.7250 }, color: '#f59e0b' },
      { id: 'ch7', name: 'Jiva Veg Sohra', category: 'Food', address: 'Sohra Market', distance: '1.0 km', rating: 4.5, coordinates: { lat: 25.2738, lon: 91.7305 }, color: '#f59e0b' },
      { id: 'ch8', name: 'Polo Orchid Resort', category: 'Accommodation', address: 'Nohsngithiang Falls', distance: '4.8 km', rating: 4.7, coordinates: { lat: 25.2355, lon: 91.7130 }, color: '#3b82f6' },
      { id: 'ch9', name: 'Cherrapunji Holiday Resort', category: 'Accommodation', address: 'Laitkynsew', distance: '8.2 km', rating: 4.6, coordinates: { lat: 25.2215, lon: 91.6780 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_10',
    name: 'Coorg',
    country: 'India',
    region: 'India',
    category: 'Nature',
    coordinates: { lat: 12.4244, lon: 75.7382 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/ABBEY_FALLS_%2CCOORG_%2CKARNATAKA.jpg/1280px-ABBEY_FALLS_%2CCOORG_%2CKARNATAKA.jpg',
    description: 'Misty coffee plantations, spice trails, Abbey Falls, and tranquil Kodava hill retreats.',
    weatherCondition: 'Mist',
    temp: 20,
    humidity: 79,
    windSpeed: 2.3,
    precipitationProb: 35,
    nearbyPlaces: [
      { id: 'co1', name: 'Abbey Falls', category: 'Nature', address: 'Madikeri, Coorg', distance: '6.8 km', rating: 4.6, coordinates: { lat: 12.4564, lon: 75.7169 }, color: '#10b981' },
      { id: 'co2', name: 'Raja’s Seat Viewpoint', category: 'Nature', address: 'Stuart Hill, Madikeri', distance: '1.1 km', rating: 4.7, coordinates: { lat: 12.4167, lon: 75.7375 }, color: '#10b981' },
      { id: 'co3', name: 'Madikeri Fort', category: 'Heritage', address: 'Madikeri Town', distance: '0.5 km', rating: 4.5, coordinates: { lat: 12.4210, lon: 75.7398 }, color: '#10b981' },
      { id: 'co4', name: 'Mandalpatti Peak', category: 'Adventure', address: 'Pushpagiri Range', distance: '18 km', rating: 4.8, coordinates: { lat: 12.5482, lon: 75.6945 }, color: '#10b981' },
      { id: 'co5', name: 'Coorg Cuisine', category: 'Food', address: 'Main Rd, Madikeri', distance: '0.4 km', rating: 4.6, coordinates: { lat: 12.4235, lon: 75.7370 }, color: '#f59e0b' },
      { id: 'co6', name: 'Ainmane Cafe & Specialty Store', category: 'Food', address: 'GT Rd, Madikeri', distance: '0.7 km', rating: 4.7, coordinates: { lat: 12.4258, lon: 75.7355 }, color: '#f59e0b' },
      { id: 'co7', name: 'Raintree Restaurant', category: 'Food', address: 'General Thimmaiah Rd', distance: '0.6 km', rating: 4.5, coordinates: { lat: 12.4222, lon: 75.7389 }, color: '#f59e0b' },
      { id: 'co8', name: 'Taj Madikeri Resort & Spa', category: 'Accommodation', address: 'Monnangeri', distance: '7.5 km', rating: 4.9, coordinates: { lat: 12.4582, lon: 75.6895 }, color: '#3b82f6' },
      { id: 'co9', name: 'Club Mahindra Madikeri', category: 'Accommodation', address: 'Galibeedu Rd', distance: '4.2 km', rating: 4.7, coordinates: { lat: 12.4488, lon: 75.7412 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_11',
    name: 'Varanasi',
    country: 'India',
    region: 'India',
    category: 'Heritage',
    coordinates: { lat: 25.3176, lon: 82.9739 },
    image: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Ganga_aarti_at_varanasi_ghat_uttar_pradesh.jpg',
    description: 'Timeless riverfront ghats, sunrise boat rides on the Ganges, and ancient spiritual heritage.',
    weatherCondition: 'Clear',
    temp: 27,
    humidity: 49,
    windSpeed: 2.6,
    precipitationProb: 5,
    nearbyPlaces: [
      { id: 'v1', name: 'Dashashwamedh Ghat', category: 'Heritage', address: 'Varanasi Ghats', distance: '2.4 km', rating: 4.9, coordinates: { lat: 25.3068, lon: 83.0104 }, color: '#10b981' },
      { id: 'v2', name: 'Kashi Vishwanath Corridor', category: 'Heritage', address: 'Lahori Tola', distance: '2.6 km', rating: 4.9, coordinates: { lat: 25.3109, lon: 83.0107 }, color: '#10b981' },
      { id: 'v3', name: 'Assi Ghat', category: 'Heritage', address: 'South Varanasi', distance: '3.9 km', rating: 4.8, coordinates: { lat: 25.2886, lon: 83.0063 }, color: '#10b981' },
      { id: 'v4', name: 'Sarnath Archaeological Site', category: 'Heritage', address: 'Sarnath, Varanasi', distance: '9.5 km', rating: 4.8, coordinates: { lat: 25.3762, lon: 83.0227 }, color: '#10b981' },
      { id: 'v5', name: 'Pizzeria Vaatika Cafe', category: 'Food', address: 'Assi Ghat', distance: '3.8 km', rating: 4.6, coordinates: { lat: 25.2895, lon: 83.0058 }, color: '#f59e0b' },
      { id: 'v6', name: 'Kashi Chat Bhandar', category: 'Food', address: 'Godowlia', distance: '2.1 km', rating: 4.7, coordinates: { lat: 25.3088, lon: 83.0052 }, color: '#f59e0b' },
      { id: 'v7', name: 'Brown Bread Bakery', category: 'Food', address: 'Bangali Tola', distance: '2.5 km', rating: 4.5, coordinates: { lat: 25.3042, lon: 83.0091 }, color: '#f59e0b' },
      { id: 'v8', name: 'BrijRama Palace', category: 'Accommodation', address: 'Darbhanga Ghat', distance: '2.5 km', rating: 4.9, coordinates: { lat: 25.3052, lon: 83.0098 }, color: '#3b82f6' },
      { id: 'v9', name: 'Taj Ganges Varanasi', category: 'Accommodation', address: 'Nadesar Palace Grounds', distance: '2.8 km', rating: 4.8, coordinates: { lat: 25.3315, lon: 82.9895 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_12',
    name: 'Kyoto',
    country: 'Japan',
    region: 'International',
    category: 'Heritage',
    coordinates: { lat: 35.0116, lon: 135.7681 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg/1280px-Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg',
    description: 'International · Ancient imperial capital adorned with wooden temples, bamboo groves, and teahouses.',
    weatherCondition: 'Clear',
    temp: 21,
    humidity: 52,
    windSpeed: 2.2,
    precipitationProb: 10,
    nearbyPlaces: [
      { id: 'k1', name: 'Fushimi Inari Shrine', category: 'Heritage', address: 'Fushimi Ward, Kyoto', distance: '4.5 km', rating: 4.9, coordinates: { lat: 34.9671, lon: 135.7727 }, color: '#10b981' },
      { id: 'k2', name: 'Kinkaku-ji (Golden Pavilion)', category: 'Heritage', address: 'Kita Ward, Kyoto', distance: '5.8 km', rating: 4.8, coordinates: { lat: 35.0394, lon: 135.7292 }, color: '#10b981' },
      { id: 'k3', name: 'Kiyomizu-dera Temple', category: 'Heritage', address: 'Higashiyama Ward', distance: '2.2 km', rating: 4.9, coordinates: { lat: 34.9949, lon: 135.7850 }, color: '#10b981' },
      { id: 'k4', name: 'Nishiki Market', category: 'Food', address: 'Nakagyo Ward, Kyoto', distance: '0.8 km', rating: 4.7, coordinates: { lat: 35.0050, lon: 135.7649 }, color: '#f59e0b' },
      { id: 'k5', name: 'Ippodo Tea House', category: 'Food', address: 'Teramachi St, Kyoto', distance: '0.6 km', rating: 4.8, coordinates: { lat: 35.0142, lon: 135.7688 }, color: '#f59e0b' },
      { id: 'k6', name: 'Gion Karyo Kaiseki', category: 'Food', address: 'Gionmachi Minamigawa', distance: '1.4 km', rating: 4.8, coordinates: { lat: 35.0018, lon: 135.7751 }, color: '#f59e0b' },
      { id: 'k7', name: 'The Thousand Kyoto', category: 'Accommodation', address: 'Shimogyo Ward', distance: '2.7 km', rating: 4.9, coordinates: { lat: 34.9868, lon: 135.7601 }, color: '#3b82f6' },
      { id: 'k8', name: 'Hotel The Celestine Kyoto Gion', category: 'Accommodation', address: 'Higashiyama Ward', distance: '1.8 km', rating: 4.8, coordinates: { lat: 34.9991, lon: 135.7749 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_13',
    name: 'Dubai',
    country: 'UAE',
    region: 'International',
    category: 'City escapes',
    coordinates: { lat: 25.2048, lon: 55.2708 },
    image: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Burj_dubai_3.11.08.jpg',
    description: 'International · Futuristic skyline, desert safaris, waterfront promenades, and Al Fahidi heritage.',
    weatherCondition: 'Clear',
    temp: 33,
    humidity: 42,
    windSpeed: 3.9,
    precipitationProb: 0,
    nearbyPlaces: [
      { id: 'd1', name: 'Burj Khalifa', category: 'City escapes', address: 'Downtown Dubai', distance: '1.1 km', rating: 4.9, coordinates: { lat: 25.1972, lon: 55.2744 }, color: '#10b981' },
      { id: 'd2', name: 'Dubai Marina Walk', category: 'City escapes', address: 'Dubai Marina', distance: '18 km', rating: 4.8, coordinates: { lat: 25.0772, lon: 55.1380 }, color: '#10b981' },
      { id: 'd3', name: 'Museum of the Future', category: 'Heritage', address: 'Sheikh Zayed Rd', distance: '1.8 km', rating: 4.8, coordinates: { lat: 25.2192, lon: 55.2819 }, color: '#10b981' },
      { id: 'd4', name: 'Arabian Tea House', category: 'Food', address: 'Al Fahidi Historical District', distance: '6.2 km', rating: 4.8, coordinates: { lat: 25.2634, lon: 55.2974 }, color: '#f59e0b' },
      { id: 'd5', name: 'Pierchic Waterfront', category: 'Food', address: 'Jumeirah Al Qasr', distance: '14 km', rating: 4.7, coordinates: { lat: 25.1338, lon: 55.1818 }, color: '#f59e0b' },
      { id: 'd6', name: 'Atmosphere Lounge (Burj Khalifa)', category: 'Food', address: 'Level 122, Downtown', distance: '1.1 km', rating: 4.8, coordinates: { lat: 25.1974, lon: 55.2746 }, color: '#f59e0b' },
      { id: 'd7', name: 'Atlantis The Palm', category: 'Accommodation', address: 'Palm Jumeirah', distance: '19 km', rating: 4.9, coordinates: { lat: 25.1304, lon: 55.1171 }, color: '#3b82f6' },
      { id: 'd8', name: 'Armani Hotel Dubai', category: 'Accommodation', address: 'Downtown Dubai', distance: '1.2 km', rating: 4.9, coordinates: { lat: 25.1975, lon: 55.2741 }, color: '#3b82f6' }
    ]
  },
  {
    id: 'dest_14',
    name: 'Zermatt',
    country: 'Switzerland',
    region: 'International',
    category: 'Mountains',
    coordinates: { lat: 46.0207, lon: 7.7491 },
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/CH.VS.Zermatt_2021-10-17_Matterhorn_8726.jpg/1280px-CH.VS.Zermatt_2021-10-17_Matterhorn_8726.jpg',
    description: 'International · Car-free Swiss alpine village at the foot of the iconic Matterhorn peak.',
    weatherCondition: 'Snow',
    temp: -2,
    humidity: 74,
    windSpeed: 4.6,
    precipitationProb: 60,
    nearbyPlaces: [
      { id: 'z1', name: 'Matterhorn Glacier Paradise', category: 'Adventure', address: 'Zermatt, Valais', distance: '6.5 km', rating: 4.9, coordinates: { lat: 45.9383, lon: 7.7303 }, color: '#10b981' },
      { id: 'z2', name: 'Gornergrat Railway', category: 'Heritage', address: 'Bahnhofplatz, Zermatt', distance: '0.4 km', rating: 4.8, coordinates: { lat: 46.0242, lon: 7.7478 }, color: '#10b981' },
      { id: 'z3', name: 'Matterhorn Museum - Zermatlantis', category: 'Heritage', address: 'Kirchplatz', distance: '0.2 km', rating: 4.7, coordinates: { lat: 46.0202, lon: 7.7468 }, color: '#10b981' },
      { id: 'z4', name: 'Chez Vrony Alpine Bistro', category: 'Food', address: 'Findeln, Zermatt', distance: '2.3 km', rating: 4.8, coordinates: { lat: 46.0135, lon: 7.7685 }, color: '#f59e0b' },
      { id: 'z5', name: 'Petit Royal Cafe', category: 'Food', address: 'Bahnhofstrasse, Zermatt', distance: '0.3 km', rating: 4.7, coordinates: { lat: 46.0218, lon: 7.7482 }, color: '#f59e0b' },
      { id: 'z6', name: 'Restaurant Whymper-Stube', category: 'Food', address: 'Bahnhofstrasse 80', distance: '0.2 km', rating: 4.6, coordinates: { lat: 46.0211, lon: 7.7475 }, color: '#f59e0b' },
      { id: 'z7', name: 'Grand Hotel Zermatterhof', category: 'Accommodation', address: 'Bahnhofstrasse 55', distance: '0.4 km', rating: 4.9, coordinates: { lat: 46.0202, lon: 7.7470 }, color: '#3b82f6' },
      { id: 'z8', name: 'Mont Cervin Palace', category: 'Accommodation', address: 'Bahnhofstrasse 31', distance: '0.3 km', rating: 4.9, coordinates: { lat: 46.0226, lon: 7.7480 }, color: '#3b82f6' }
    ]
  }
];

let seeded = false;
const ensureDestinationsSeeded = async () => {
  if (!getDBStatus() || seeded) return;
  try {
    for (const dest of SEED_DESTINATIONS) {
      await Destination.findOneAndUpdate(
        { id: dest.id },
        dest,
        { upsert: true, new: true }
      );
    }
    seeded = true;
  } catch (err) {
    console.error('[Destination Seed] Notice:', err.message);
  }
};

const getDestinationsList = async () => {
  await ensureDestinationsSeeded();
  if (getDBStatus()) {
    const docs = await Destination.find({}).sort({ id: 1 });
    if (docs.length > 0) return docs;
  }
  return SEED_DESTINATIONS;
};

const computeSuitability = ({ temperature, condition, humidity, windSpeed }) => {
  let score = 100;
  const factors = [];
  const condLower = (condition || '').toLowerCase();

  if (temperature > 32) {
    const p = Math.min(25, Math.round((temperature - 32) * 2.5));
    score -= p;
    factors.push({ name: 'High Heat', impact: 'Negative', detail: `${temperature}°C exceeds ideal 32°C comfort threshold (-${p} pts)` });
  } else if (temperature < 12) {
    const p = Math.min(25, Math.round((12 - temperature) * 2));
    score -= p;
    factors.push({ name: 'Cold Temperature', impact: 'Negative', detail: `${temperature}°C requires thermal layering (-${p} pts)` });
  } else {
    factors.push({ name: 'Temperature', impact: 'Positive', detail: `Comfortable ${temperature}°C ambient temperature` });
  }

  if (condLower.includes('thunder') || condLower.includes('storm')) {
    score -= 45;
    factors.push({ name: 'Storm Risk', impact: 'Severe', detail: 'Thunderstorms expected — avoid exposed outdoor trails (-45 pts)' });
  } else if (condLower.includes('rain') || condLower.includes('drizzle')) {
    score -= 30;
    factors.push({ name: 'Rainfall', impact: 'Negative', detail: 'Rainy conditions — pack waterproof gear (-30 pts)' });
  } else if (condLower.includes('snow')) {
    score -= 25;
    factors.push({ name: 'Snowfall', impact: 'Negative', detail: 'Snowy terrain — plan winter transport carefully (-25 pts)' });
  } else if (condLower.includes('mist') || condLower.includes('fog')) {
    score -= 15;
    factors.push({ name: 'Misty Visibility', impact: 'Negative', detail: 'Morning mist/fog — scenic but drive carefully (-15 pts)' });
  } else if (condLower.includes('cloud')) {
    score -= 10;
    factors.push({ name: 'Cloud Cover', impact: 'Positive', detail: 'Soft overcast lighting great for photography (-10 pts)' });
  } else {
    factors.push({ name: 'Sky Clarity', impact: 'Positive', detail: 'Clear skies ideal for sightseeing and viewpoints' });
  }

  if (windSpeed > 5) {
    const p = Math.min(18, Math.round((windSpeed - 5) * 3));
    score -= p;
    factors.push({ name: 'Wind Velocity', impact: 'Negative', detail: `Breezy winds at ${windSpeed} m/s (-${p} pts)` });
  }

  if (humidity > 80) {
    score -= 8;
    factors.push({ name: 'Humidity', impact: 'Negative', detail: `High humidity at ${humidity}% (-8 pts)` });
  }

  score = Math.max(15, Math.min(100, Math.round(score)));

  let category = 'Ideal';
  let color = '#4ADE80';
  let summary = 'Ideal conditions for outdoor sightseeing, walking tours, and photography.';
  let suggestedActivityTypes = ['Sightseeing', 'Adventure', 'Nature Trails'];
  let tips = ['Stay hydrated and carry sunglasses during midday.'];

  if (score >= 80) {
    category = 'Ideal';
    color = '#4ADE80';
  } else if (score >= 60) {
    category = 'Favorable';
    color = '#38BDF8';
    summary = 'Good overall conditions for exploring landmarks, markets, and local cuisine.';
    suggestedActivityTypes = ['City Walks', 'Heritage', 'Local Food'];
    tips = ['Keep a light jacket handy for evening breezes.'];
  } else if (score >= 40) {
    category = 'Moderate';
    color = '#FBBF24';
    summary = 'Mixed weather conditions. Balance outdoor sightseeing with indoor cafés and museums.';
    suggestedActivityTypes = ['Museums', 'Cafés', 'Shopping'];
    tips = ['Carry a compact umbrella or windproof outer layer.'];
  } else {
    category = 'Poor';
    color = '#F87171';
    summary = 'Inclement weather expected. Focus on indoor cultural spots and cozy dining.';
    suggestedActivityTypes = ['Indoor Museums', 'Food', 'Relaxation'];
    tips = ['Postpone exposed mountain or water excursions until skies clear.'];
  }

  return { score, category, color, summary, factors, suggestedActivityTypes, tips };
};

const buildFallbackForecast = (baseTemp, condition) => {
  const slots = [
    { time: '06:00', day: 'Today', offset: -3 },
    { time: '09:00', day: 'Today', offset: -1 },
    { time: '12:00', day: 'Today', offset: 2 },
    { time: '15:00', day: 'Today', offset: 3 },
    { time: '18:00', day: 'Today', offset: 1 },
    { time: '21:00', day: 'Today', offset: -2 },
    { time: '09:00', day: 'Tomorrow', offset: 0 },
    { time: '15:00', day: 'Tomorrow', offset: 3 }
  ];
  const isRain = (condition || '').toLowerCase().includes('rain') || (condition || '').toLowerCase().includes('thunder');
  return slots.map((s) => ({
    time: s.time,
    day: s.day,
    temp: Math.round(baseTemp + s.offset),
    condition,
    rainProb: isRain ? 75 : 15
  }));
};

const mapWeatherCode = (code) => {
  if (code >= 95) return { condition: 'Thunderstorm', description: 'Thunderstorm activity' };
  if (code >= 71 && code <= 86) return { condition: 'Snow', description: 'Snowy conditions' };
  if (code >= 51 && code <= 67) return { condition: 'Rain', description: 'Light to moderate rain' };
  if (code >= 45 && code <= 48) return { condition: 'Mist', description: 'Misty atmospheric fog' };
  if (code >= 1 && code <= 3) return { condition: 'Clouds', description: 'Partly cloudy skies' };
  return { condition: 'Clear', description: 'Clear skies' };
};

const fetchWeatherForCity = async (cityInput = 'Manali') => {
  const cityName = cityInput.trim() || 'Manali';
  const allDests = await getDestinationsList();
  const curated = allDests.find((d) => d.name.toLowerCase() === cityName.toLowerCase());

  let temperature = curated ? curated.temp : 22;
  let condition = curated ? curated.weatherCondition : 'Clear';
  let description = curated ? curated.description : 'Clear skies';
  let humidity = curated ? curated.humidity : 52;
  let windSpeed = curated ? curated.windSpeed : 3.4;
  let precipitationProb = curated ? curated.precipitationProb : 10;
  let country = curated ? curated.country : 'India';
  let destination = curated ? curated.name : cityName;
  let lat = curated?.coordinates?.lat;
  let lon = curated?.coordinates?.lon;
  let forecast = null;
  let isLive = false;

  // Resolve coordinates if custom city
  if (lat === undefined || lon === undefined) {
    try {
      const geo = await axios.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`,
        { timeout: 2500 }
      );
      if (geo.data.results && geo.data.results.length > 0) {
        const loc = geo.data.results[0];
        lat = loc.latitude;
        lon = loc.longitude;
        destination = loc.name;
        country = loc.country || country;
      }
    } catch {
      // ignore
    }
  }

  // Fetch actual live hourly forecast & current weather from Open-Meteo for EVERY city
  if (lat !== undefined && lon !== undefined) {
    try {
      const wRes = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,precipitation_probability,weathercode&forecast_days=2&timezone=auto`,
        { timeout: 3000 }
      );
      const cw = wRes.data.current_weather;
      const hourly = wRes.data.hourly;

      if (cw) {
        temperature = Math.round(cw.temperature);
        windSpeed = Number((cw.windspeed / 3.6).toFixed(1));
        const mapped = mapWeatherCode(cw.weathercode);
        condition = mapped.condition;
        description = mapped.description;
        isLive = true;
      }

      if (hourly && Array.isArray(hourly.time) && Array.isArray(hourly.temperature_2m)) {
        // Sample 8 actual 3-hour interval points from the real hourly forecast
        const indices = [6, 9, 12, 15, 18, 21, 33, 39].filter((i) => i < hourly.time.length);
        forecast = indices.map((idx) => {
          const iso = hourly.time[idx]; // e.g. "2026-12-02T09:00"
          const timePart = iso.slice(11, 16);
          const dayLabel = idx < 24 ? 'Today' : 'Tomorrow';
          const code = hourly.weathercode ? hourly.weathercode[idx] : 0;
          return {
            time: timePart,
            day: dayLabel,
            temp: Math.round(hourly.temperature_2m[idx]),
            condition: mapWeatherCode(code).condition,
            rainProb: hourly.precipitation_probability ? hourly.precipitation_probability[idx] : 10
          };
        });
        if (hourly.relativehumidity_2m && hourly.relativehumidity_2m[12] !== undefined) {
          humidity = Math.round(hourly.relativehumidity_2m[12]);
        }
        if (hourly.precipitation_probability && hourly.precipitation_probability[12] !== undefined) {
          precipitationProb = Math.round(hourly.precipitation_probability[12]);
        }
      }
    } catch {
      // Fallback gracefully if Open-Meteo is unreachable
    }
  }

  if (!forecast || forecast.length === 0) {
    forecast = buildFallbackForecast(temperature, condition);
  }

  const suitability = computeSuitability({ temperature, condition, humidity, windSpeed });

  return {
    destination,
    country,
    temperature,
    feelsLike: temperature - 1,
    condition,
    description,
    humidity,
    windSpeed,
    precipitationProb,
    isLive,
    lastUpdated: new Date().toISOString(),
    forecast,
    suitability
  };
};

// @route GET /api/weather/current
const getCurrentWeather = async (req, res) => {
  try {
    const city = req.query.city || 'Manali';
    const data = await fetchWeatherForCity(city);
    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve weather', error: error.message });
  }
};

// @route GET /api/weather/forecast
const getWeatherForecast = async (req, res) => {
  try {
    const city = req.query.city || 'Manali';
    const data = await fetchWeatherForCity(city);
    res.json({ destination: data.destination, data: data.forecast });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve forecast', error: error.message });
  }
};

// @route GET /api/weather/featured
const getFeaturedWeather = async (req, res) => {
  try {
    const allDests = await getDestinationsList();
    const preferredIds = ['dest_1', 'dest_6', 'dest_5', 'dest_9'];
    const picks = preferredIds.map((id) => allDests.find((d) => d.id === id)).filter(Boolean);

    const list = (picks.length >= 4 ? picks : allDests.slice(0, 4)).map((d) => ({
      destination: d.name,
      country: d.country,
      temperature: d.temp,
      feelsLike: d.temp - 1,
      condition: d.weatherCondition,
      description: d.description,
      humidity: d.humidity,
      windSpeed: d.windSpeed,
      precipitationProb: d.precipitationProb,
      isLive: false,
      lastUpdated: new Date().toISOString()
    }));
    res.json({ data: list });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve featured weather', error: error.message });
  }
};

// @route GET /api/destinations/search
const searchDestinations = async (req, res) => {
  try {
    const text = (req.query.text || '').trim().toLowerCase();
    const category = (req.query.category || 'All').trim();
    const region = (req.query.region || 'All').trim();

    const allDests = await getDestinationsList();

    let results = allDests.filter((d) => {
      const matchesCat = category === 'All' || !category || d.category.toLowerCase() === category.toLowerCase();
      const matchesRegion = region === 'All' || !region || (d.region || 'India').toLowerCase() === region.toLowerCase();
      const matchesText =
        !text ||
        d.name.toLowerCase().includes(text) ||
        d.country.toLowerCase().includes(text) ||
        d.description.toLowerCase().includes(text);
      return matchesCat && matchesRegion && matchesText;
    });

    if (text && results.length === 0) {
      try {
        const geo = await axios.get(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(text)}&count=3&language=en&format=json`,
          { timeout: 2500 }
        );
        if (geo.data.results) {
          results = geo.data.results.map((loc, idx) => ({
            id: `geo_${loc.id || idx}`,
            name: loc.name,
            country: loc.country || 'Global',
            region: (loc.country || '').toLowerCase() === 'india' ? 'India' : 'International',
            category: 'City escapes',
            coordinates: { lat: loc.latitude, lon: loc.longitude },
            image: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?q=80&w=1200&auto=format&fit=crop',
            description: `Explore ${loc.name}, ${loc.country || ''} with live weather & trip planning.`,
            weatherCondition: 'Clear',
            temp: 22
          }));
        }
      } catch {
        // Return empty array if offline
      }
    }

    res.json({ data: results });
  } catch (error) {
    res.status(500).json({ message: 'Destination search failed', error: error.message });
  }
};

// @route GET /api/destinations/nearby
const getNearbyPlaces = async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lon = parseFloat(req.query.lon);
    const allDests = await getDestinationsList();

    if (!isNaN(lat) && !isNaN(lon)) {
      const match = allDests.find(
        (d) => Math.abs(d.coordinates.lat - lat) < 0.6 && Math.abs(d.coordinates.lon - lon) < 0.6
      );
      if (match && match.nearbyPlaces && match.nearbyPlaces.length > 0) {
        return res.json({ data: match.nearbyPlaces });
      }
      return res.json({
        data: [
          { id: 'np_1', name: 'Central Heritage Plaza', category: 'Heritage', address: 'City Center', distance: '1.2 km', rating: 4.7, coordinates: { lat: lat + 0.008, lon: lon + 0.006 }, color: '#10b981' },
          { id: 'np_2', name: 'Local Artisan Cafe', category: 'Food', address: 'Main Promenade', distance: '0.9 km', rating: 4.6, coordinates: { lat: lat - 0.005, lon: lon + 0.004 }, color: '#f59e0b' },
          { id: 'np_3', name: 'City Center Grand Hotel', category: 'Accommodation', address: 'Station Road', distance: '1.5 km', rating: 4.7, coordinates: { lat: lat + 0.004, lon: lon - 0.007 }, color: '#3b82f6' },
          { id: 'np_4', name: 'Scenic Viewpoint', category: 'Nature', address: 'Hilltop Overlook', distance: '3.4 km', rating: 4.8, coordinates: { lat: lat + 0.012, lon: lon - 0.009 }, color: '#10b981' }
        ]
      });
    }

    res.json({ data: allDests[0]?.nearbyPlaces || [] });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load nearby places', error: error.message });
  }
};

module.exports = {
  getCurrentWeather,
  getWeatherForecast,
  getFeaturedWeather,
  searchDestinations,
  getNearbyPlaces
};
