const express = require('express');
const Member = require('../models/Member');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get all members
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = '' } = req.query;
    
    const query = {};
    
    if (search) {
      query.$or = [
        { nama: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { memberId: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) {
      query.status = status;
    }

    const members = await Member.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Member.countDocuments(query);

    res.json({
      success: true,
      data: members,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get members error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// Get single member
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    
    if (!member) {
      return res.status(404).json({ 
        success: false,
        message: 'Member not found' 
      });
    }

    res.json({
      success: true,
      data: member
    });
  } catch (error) {
    console.error('Get member error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// Create member
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { nama, email, noTelepon, alamat, tanggalLahir, jenisKelamin, status } = req.body;

    // Validation
    if (!nama || !email || !noTelepon || !alamat || !tanggalLahir || !jenisKelamin) {
      return res.status(400).json({ 
        success: false,
        message: 'All required fields must be provided' 
      });
    }

    // Check if email already exists
    const existingMember = await Member.findOne({ email });
    if (existingMember) {
      return res.status(400).json({ 
        success: false,
        message: 'Member with this email already exists' 
      });
    }

    const memberData = {
      nama,
      email,
      noTelepon,
      alamat,
      tanggalLahir,
      jenisKelamin,
      status: status || 'Tertunda'
    };

    const member = new Member(memberData);
    await member.save();

    res.status(201).json({
      success: true,
      message: 'Member created successfully',
      data: member
    });
  } catch (error) {
    console.error('Create member error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// Update member
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { nama, email, noTelepon, alamat, tanggalLahir, jenisKelamin, status } = req.body;

    // Check if email already exists (excluding current member)
    if (email) {
      const existingMember = await Member.findOne({ 
        email, 
        _id: { $ne: req.params.id } 
      });
      
      if (existingMember) {
        return res.status(400).json({ 
          success: false,
          message: 'Member with this email already exists' 
        });
      }
    }

    const updateData = {};
    if (nama) updateData.nama = nama;
    if (email) updateData.email = email;
    if (noTelepon) updateData.noTelepon = noTelepon;
    if (alamat) updateData.alamat = alamat;
    if (tanggalLahir) updateData.tanggalLahir = tanggalLahir;
    if (jenisKelamin) updateData.jenisKelamin = jenisKelamin;
    if (status) updateData.status = status;

    const member = await Member.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!member) {
      return res.status(404).json({ 
        success: false,
        message: 'Member not found' 
      });
    }

    res.json({
      success: true,
      message: 'Member updated successfully',
      data: member
    });
  } catch (error) {
    console.error('Update member error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// Delete member
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);

    if (!member) {
      return res.status(404).json({ 
        success: false,
        message: 'Member not found' 
      });
    }

    res.json({
      success: true,
      message: 'Member deleted successfully',
      data: member
    });
  } catch (error) {
    console.error('Delete member error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;
