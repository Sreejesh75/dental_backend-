const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required']
  },
  qualification: {
    type: String
  },
  experienceYears: {
    type: Number,
    min: [0, 'Experience years cannot be negative'],
    default: 0
  },
  clinicName: {
    type: String,
    required: [true, 'Clinic name is required']
  },
  clinicAddress: {
    type: String
  },
  consultationFee: {
    type: Number,
    min: [1, 'Consultation fee must be greater than 0'],
    required: [true, 'Consultation fee is required']
  },
  about: {
    type: String
  },
  services: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Service'
  }],
  profileImage: {
    type: String
  },
  availableDays: {
    type: [String],
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    default: []
  },
  availableTimeSlots: [{
    startTime: {
      type: String, // e.g., "09:00"
      required: true
    },
    endTime: {
      type: String, // e.g., "10:00"
      required: true
    }
  }],
  isAvailable: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Doctor', doctorSchema);
