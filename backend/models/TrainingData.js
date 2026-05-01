const mongoose = require('mongoose');

const trainingDataSchema = new mongoose.Schema({
  fingerprintImage: {
    filename: { type: String, required: true },
    path: { type: String, required: true },
    size: { type: Number, required: true }
  },
  actualBloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  metadata: {
    source: { type: String }, // Where the data came from
    quality: { type: Number, min: 0, max: 100 },
    verified: { type: Boolean, default: false },
    demographic: {
      age: { type: Number },
      gender: { type: String, enum: ['male', 'female', 'other'] },
      ethnicity: { type: String }
    }
  },
  extractedFeatures: {
    ridgeCount: { type: Number },
    patternType: { type: String, enum: ['loop', 'whorl', 'arch'] },
    minutiaePoints: { type: Number },
    qualityScore: { type: Number, min: 0, max: 100 },
    biometricFeatures: [mongoose.Schema.Types.Mixed] // Array of extracted features
  },
  usedInTraining: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
trainingDataSchema.index({ actualBloodGroup: 1 });
trainingDataSchema.index({ usedInTraining: 1 });

module.exports = mongoose.model('TrainingData', trainingDataSchema);
