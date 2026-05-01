const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');

class HybridAnalyzer {
  constructor() {
    this.useRealML = false;
    this.mockAnalyzer = require('./fingerprintAnalyzer');
    this.realMLAnalyzer = null;
    this.initializeAnalyzer();
  }

  async initializeAnalyzer() {
    try {
      // Try to load the real ML analyzer
      this.realMLAnalyzer = require('./realMLAnalyzer');
      console.log('Real ML analyzer loaded successfully');
      this.useRealML = true;
    } catch (error) {
      console.log('Real ML analyzer failed to load, using mock analyzer:', error.message);
      this.useRealML = false;
    }
  }

  async analyzeFingerprint(imagePath) {
    try {
      // First try the real ML analyzer if available
      if (this.useRealML && this.realMLAnalyzer) {
        try {
          console.log('Attempting real ML analysis...');
          const result = await this.realMLAnalyzer.analyzeFingerprint(imagePath);
          console.log('Real ML analysis successful');
          return {
            ...result,
            analysisType: 'real-ml',
            modelVersion: result.modelVersion || 'v2.0-real-ml'
          };
        } catch (mlError) {
          console.log('Real ML analysis failed, falling back to mock analyzer:', mlError.message);
          this.useRealML = false; // Disable real ML for now
        }
      }

      // Fallback to mock analyzer
      console.log('Using mock analyzer for fingerprint analysis...');
      const result = await this.mockAnalyzer.analyzeFingerprint(imagePath);
      
      return {
        ...result,
        analysisType: 'mock-heuristic',
        modelVersion: 'v1.0-mock',
        fallbackReason: this.useRealML ? 'Real ML temporarily unavailable' : 'Using enhanced mock analyzer'
      };

    } catch (error) {
      console.error('All analysis methods failed:', error);
      throw new Error('Fingerprint analysis failed - please try again');
    }
  }

  // Enhanced mock analysis with better features
  async enhancedMockAnalysis(imagePath) {
    try {
      // Basic image preprocessing
      const image = sharp(imagePath);
      const metadata = await image.metadata();
      
      // Extract basic features
      const processedImage = await image
        .resize(256, 256, { fit: 'fill', background: { r: 255, g: 255, b: 255 } })
        .greyscale()
        .normalize()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const { data, width, height } = processedImage;
      
      // Enhanced feature extraction
      const features = this.extractEnhancedFeatures(data, width, height);
      
      // Improved classification
      const prediction = this.improvedClassification(features);
      
      return {
        bloodGroup: prediction.bloodGroup,
        confidence: prediction.confidence,
        features: features,
        modelVersion: 'v1.5-enhanced-mock',
        analysisType: 'enhanced-mock',
        processingTime: Date.now()
      };

    } catch (error) {
      console.error('Enhanced mock analysis failed:', error);
      throw new Error('Analysis failed');
    }
  }

  extractEnhancedFeatures(data, width, height) {
    // Calculate basic statistics
    let sum = 0;
    let sumSquares = 0;
    let transitions = 0;
    
    for (let i = 0; i < data.length; i++) {
      sum += data[i];
      sumSquares += data[i] * data[i];
      
      // Count transitions (edge detection)
      if (i > 0 && Math.abs(data[i] - data[i-1]) > 30) {
        transitions++;
      }
    }
    
    const mean = sum / data.length;
    const variance = (sumSquares / data.length) - (mean * mean);
    const stdDev = Math.sqrt(variance);
    
    // Calculate entropy (simplified)
    const histogram = new Array(256).fill(0);
    for (let i = 0; i < data.length; i++) {
      histogram[Math.floor(data[i])]++;
    }
    
    let entropy = 0;
    for (let i = 0; i < 256; i++) {
      if (histogram[i] > 0) {
        const probability = histogram[i] / data.length;
        entropy -= probability * Math.log2(probability);
      }
    }
    
    return {
      mean: Math.round(mean),
      stdDev: Math.round(stdDev),
      entropy: Math.round(entropy * 100) / 100,
      transitions: transitions,
      contrast: Math.round((stdDev / 128) * 100),
      quality: Math.min(100, Math.max(0, (255 - Math.abs(mean - 128)) / 255 * 100))
    };
  }

  improvedClassification(features) {
    const { mean, stdDev, entropy, transitions, contrast, quality } = features;
    
    // Enhanced classification based on multiple features
    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    
    // Create feature-based scoring
    const scores = bloodGroups.map(bg => {
      let score = 0;
      
      // Mean-based classification (different blood groups tend to have different average intensities)
      if (bg.includes('A')) {
        score += (mean >= 100 && mean <= 140) ? 0.3 : 0.1;
      } else if (bg.includes('B')) {
        score += (mean >= 80 && mean <= 120) ? 0.3 : 0.1;
      } else if (bg.includes('AB')) {
        score += (mean >= 90 && mean <= 130) ? 0.3 : 0.1;
      } else if (bg.includes('O')) {
        score += (mean >= 110 && mean <= 150) ? 0.3 : 0.1;
      }
      
      // Standard deviation contribution
      score += (stdDev >= 30 && stdDev <= 60) ? 0.2 : 0.1;
      
      // Entropy contribution (texture complexity)
      score += (entropy >= 6 && entropy <= 8) ? 0.2 : 0.1;
      
      // Transitions (edge density)
      score += (transitions >= 1000 && transitions <= 3000) ? 0.2 : 0.1;
      
      // Quality bonus
      score += (quality / 100) * 0.1;
      
      return { bloodGroup: bg, score };
    });
    
    // Sort by score and select best
    scores.sort((a, b) => b.score - a.score);
    const best = scores[0];
    
    // Calculate confidence based on score difference and quality
    const confidence = Math.min(95, (best.score * quality) / 100 * 100);
    
    return {
      bloodGroup: best.bloodGroup,
      confidence: Math.round(confidence * 100) / 100
    };
  }

  // Method to switch between analyzers
  setAnalyzerType(type) {
    if (type === 'real-ml' && this.realMLAnalyzer) {
      this.useRealML = true;
      console.log('Switched to real ML analyzer');
    } else if (type === 'mock') {
      this.useRealML = false;
      console.log('Switched to mock analyzer');
    }
  }

  // Get current analyzer status
  getAnalyzerStatus() {
    return {
      currentAnalyzer: this.useRealML ? 'real-ml' : 'mock',
      realMLAvailable: !!this.realMLAnalyzer,
      fallbackReady: true
    };
  }
}

module.exports = new HybridAnalyzer();
