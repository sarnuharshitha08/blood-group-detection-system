const mongoose = require('mongoose');

const fingerprintSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fingerprintImage: {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    path: { type: String, required: true },
    size: { type: Number, required: true },
    mimetype: { type: String, required: true }
  },
  analysisResults: {
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    features: {
      ridgeCount: { type: Number },
      patternType: { type: String, enum: ['loop', 'whorl', 'arch'] },
      minutiaePoints: { type: Number },
      qualityScore: { type: Number, min: 0, max: 100 }
    },
    processingTime: { type: Number }, // in milliseconds
    modelVersion: { type: String, default: 'v1.0' }
  },
  verified: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    maxlength: 500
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

// Update the updatedAt field on save
fingerprintSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for efficient queries
fingerprintSchema.index({ userId: 1, createdAt: -1 });
fingerprintSchema.index({ 'analysisResults.bloodGroup': 1 });

module.exports = mongoose.model('Fingerprint', fingerprintSchema);
