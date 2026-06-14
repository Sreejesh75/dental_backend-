const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Create Doctor Profile
// @route   POST /api/doctors
// @access  Private (doctor)
exports.createDoctorProfile = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.userId = req.user.id;

    // Check if profile already exists
    const publishedDoctor = await Doctor.findOne({ userId: req.user.id });
    if (publishedDoctor) {
      res.status(400);
      throw new Error('Doctor profile already exists for this user');
    }

    const doctor = await Doctor.create(req.body);

    res.status(201).json({
      success: true,
      data: doctor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update Doctor Profile
// @route   PUT /api/doctors/:id
// @access  Private (doctor)
exports.updateDoctorProfile = async (req, res, next) => {
  try {
    let doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      res.status(404);
      throw new Error(`Doctor not found with id of ${req.params.id}`);
    }

    // Make sure user is doctor owner
    if (doctor.userId.toString() !== req.user.id) {
      res.status(403);
      throw new Error('User not authorized to update this profile');
    }

    doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: doctor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Doctor Profile
// @route   GET /api/doctors/:id
// @access  Public
exports.getDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('userId', 'name email phone');

    if (!doctor) {
      res.status(404);
      throw new Error(`Doctor not found with id of ${req.params.id}`);
    }

    res.status(200).json({
      success: true,
      data: doctor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Doctors
// @route   GET /api/doctors
// @access  Public
exports.getDoctors = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit', 'name'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Construct search query
    let queryObj = { ...reqQuery };
    
    // Create query
    query = Doctor.find(queryObj);

    // Filter by doctor name from User model
    if (req.query.name) {
      const users = await User.find({ name: { $regex: req.query.name, $options: 'i' }, role: 'doctor' });
      const userIds = users.map(user => user._id);
      query = Doctor.find({ userId: { $in: userIds }, ...queryObj });
    }

    // Filter by specialization
    if (req.query.specialization) {
      query = query.find({ specialization: { $regex: req.query.specialization, $options: 'i' } });
    }

    // Populate user info
    query = query.populate('userId', 'name email phone');

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Doctor.countDocuments(query);

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const doctors = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: doctors.length,
      pagination,
      data: doctors
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle Availability
// @route   PATCH /api/doctors/:id/availability
// @access  Private (doctor)
exports.toggleAvailability = async (req, res, next) => {
  try {
    const { isAvailable } = req.body;
    
    if (isAvailable === undefined) {
      res.status(400);
      throw new Error('Please provide isAvailable boolean value');
    }

    let doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      res.status(404);
      throw new Error(`Doctor not found with id of ${req.params.id}`);
    }

    // Make sure user is doctor owner
    if (doctor.userId.toString() !== req.user.id) {
      res.status(403);
      throw new Error('User not authorized to update this profile');
    }

    doctor.isAvailable = isAvailable;
    await doctor.save();

    res.status(200).json({
      success: true,
      data: doctor
    });
  } catch (error) {
    next(error);
  }
};
