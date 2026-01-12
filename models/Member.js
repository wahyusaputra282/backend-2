const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  memberId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  nama: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  noTelepon: {
    type: String,
    required: true,
    trim: true
  },
  alamat: {
    type: String,
    required: true,
    trim: true
  },
  tanggalLahir: {
    type: Date,
    required: true
  },
  jenisKelamin: {
    type: String,
    enum: ['Laki-laki', 'Perempuan'],
    required: true
  },
  tanggalBergabung: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Aktif', 'Tidak Aktif', 'Tertunda'],
    default: 'Tertunda'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-update updatedAt
memberSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Generate member ID before saving
memberSchema.pre('save', async function(next) {
  if (this.isNew && !this.memberId) {
    const count = await mongoose.model('Member').countDocuments();
    this.memberId = `AST${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Member', memberSchema);
