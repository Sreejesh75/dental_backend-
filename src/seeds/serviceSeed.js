const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Service = require('../models/Service');
const connectDB = require('../config/db');

// Load environment variables
dotenv.config();

const services = [
  {
    name: "Oral Surgery",
    description: "Advanced oral surgery treatments",
    image: "https://res.cloudinary.com/dphhgmvkk/image/upload/v1781326333/surgery_mdtle7.jpg",
    isActive: true
  },
  {
    name: "Orthodontics",
    description: "Teeth alignment and braces",
    image: "https://res.cloudinary.com/dphhgmvkk/image/upload/v1781326335/orthodonics_22_l2hw8d.jpg",
    isActive: true
  },
  {
    name: "Dental Cleaning",
    description: "Professional cleaning services",
    image: "https://res.cloudinary.com/dphhgmvkk/image/upload/v1781326334/cleaning_suxr0k.jpg",
    isActive: true
  },
  {
    name: "Root Canal",
    description: "Root canal treatment services",
    image: "https://res.cloudinary.com/dphhgmvkk/image/upload/v1781326333/root_canal_uwu5nw.jpg",
    isActive: true
  },
  {
    name: "Teeth Whitening",
    description: "Smile brightening treatments",
    image: "https://res.cloudinary.com/dphhgmvkk/image/upload/v1781326334/whitening_dj7lne.jpg",
    isActive: true
  },
  {
    name: "Braces",
    description: "Dental braces treatment",
    image: "https://res.cloudinary.com/dphhgmvkk/image/upload/v1781326333/braces_vnvihr.jpg",
    isActive: true
  },
  {
    name: "Dental Implants",
    description: "Permanent tooth replacement solutions",
    image: "https://res.cloudinary.com/dphhgmvkk/image/upload/v1781326333/implant_gfpvvz.jpg",
    isActive: true
  }
];

const seedServices = async () => {
  try {
    // Connect to database
    await connectDB();

    // Iterate through services and insert if they don't exist
    for (const service of services) {
      const existingService = await Service.findOne({ name: service.name });
      
      if (!existingService) {
        await Service.create(service);
        console.log(`Inserted: ${service.name}`);
      } else {
        console.log(`Skipped (already exists): ${service.name}`);
      }
    }

    console.log('Services seeded successfully');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedServices();
