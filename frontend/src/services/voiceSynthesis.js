// Enhanced Voice Synthesis Service - Natural Human Voices
class VoiceSynthesisService {
  constructor() {
    this.synth = window.speechSynthesis;
    this.voices = [];
    this.isSupported = 'speechSynthesis' in window;
    
    // Load voices when available
    if (this.isSupported) {
      this.loadVoices();
      // Reload voices on Chrome (voices load asynchronously)
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  loadVoices() {
    this.voices = this.synth.getVoices();
    console.log('Available voices:', this.voices.map(v => `${v.name} (${v.lang})`));
  }

  // Get the best voice for the requested type and tone
  getBestVoice(voiceType = 'female', tone = 'energetic') {
    if (!this.isSupported || this.voices.length === 0) {
      console.warn('No voices available');
      return null;
    }

    console.log(`Looking for ${voiceType} ${tone} voice...`);
    console.log('Available voices:', this.voices.map(v => `${v.name} (${v.lang})`));

    // Try to find voices by gender keywords in name
    const femaleKeywords = ['female', 'woman', 'girl', 'samantha', 'karen', 'moira', 'tessa', 'zira'];
    const maleKeywords = ['male', 'man', 'boy', 'david', 'alex', 'daniel', 'aaron', 'lee'];
    
    let filteredVoices = [...this.voices];
    
    // Filter by voice type
    if (voiceType === 'female') {
      filteredVoices = this.voices.filter(voice => 
        femaleKeywords.some(keyword => 
          voice.name.toLowerCase().includes(keyword.toLowerCase())
        )
      );
    } else if (voiceType === 'male') {
      filteredVoices = this.voices.filter(voice => 
        maleKeywords.some(keyword => 
          voice.name.toLowerCase().includes(keyword.toLowerCase())
        )
      );
    }
    
    // If no gender-specific voices found, use English voices
    if (filteredVoices.length === 0) {
      filteredVoices = this.voices.filter(voice => 
        voice.lang.startsWith('en-') || voice.lang.startsWith('en_')
      );
    }
    
    // If still no voices, use all available
    if (filteredVoices.length === 0) {
      filteredVoices = this.voices;
    }

    // Prefer local service voices (built-in) over online voices
    const localVoices = filteredVoices.filter(voice => voice.localService);
    const selectedVoice = localVoices.length > 0 ? localVoices[0] : filteredVoices[0];
    
    console.log(`Selected voice: ${selectedVoice.name} (${selectedVoice.lang})`);
    return selectedVoice;
  }

  // Get voice parameters based on tone - make differences more dramatic
  getVoiceParameters(tone = 'energetic', voiceType = 'female') {
    const parameters = {
      energetic: {
        rate: 1.3,  // Much faster
        pitch: voiceType === 'male' ? 0.7 : 1.4,  // Much higher for female, lower for male
        volume: 1.0
      },
      professional: {
        rate: 0.8,  // Much slower
        pitch: voiceType === 'male' ? 0.5 : 1.0,  // Much lower for male, normal for female
        volume: 0.8
      },
      casual: {
        rate: 1.0,  // Normal speed
        pitch: voiceType === 'male' ? 0.8 : 1.2,  // Slightly low for male, slightly high for female
        volume: 0.9
      }
    };

    console.log(`Voice parameters for ${voiceType} ${tone}:`, parameters[tone]);
    return parameters[tone] || parameters.energetic;
  }

  // Speak text with natural voice
  speak(text, options = {}) {
    if (!this.isSupported) {
      console.warn('Speech synthesis not supported');
      return Promise.reject(new Error('Speech synthesis not supported'));
    }

    // Cancel any ongoing speech
    this.stop();

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      const { voiceType = 'female', tone = 'energetic' } = options;

      // Set voice
      const voice = this.getBestVoice(voiceType, tone);
      if (voice) {
        utterance.voice = voice;
      }

      // Set parameters with dramatic differences
      const params = this.getVoiceParameters(tone, voiceType);
      utterance.rate = params.rate;
      utterance.pitch = params.pitch;
      utterance.volume = params.volume;

      // Event handlers
      utterance.onend = () => {
        console.log(`Speech finished: ${voiceType} ${tone} voice`);
        resolve({
          success: true,
          voice: voice?.name || 'default',
          duration: Date.now() - startTime
        });
      };

      utterance.onerror = (event) => {
        console.error('Speech error:', event.error);
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };

      utterance.onstart = () => {
        console.log(`Speech started: ${voiceType} ${tone} voice using ${voice?.name || 'default voice'}`);
      };

      const startTime = Date.now();
      this.synth.speak(utterance);
    });
  }

  // Stop current speech
  stop() {
    if (this.isSupported) {
      this.synth.cancel();
    }
  }

  // Pause current speech
  pause() {
    if (this.isSupported) {
      this.synth.pause();
    }
  }

  // Resume paused speech
  resume() {
    if (this.isSupported) {
      this.synth.resume();
    }
  }

  // Check if speech is currently speaking
  isSpeaking() {
    return this.isSupported && this.synth.speaking;
  }

  // Get available voices info
  getAvailableVoices() {
    if (!this.isSupported) return [];
    
    return this.voices.map(voice => ({
      name: voice.name,
      lang: voice.lang,
      localService: voice.localService,
      voiceURI: voice.voiceURI
    }));
  }

  // Test different voice combinations
  async testVoice(text = "Hello! This is a test of the voice synthesis system.", voiceType = 'female', tone = 'energetic') {
    try {
      console.log(`\n🎙️ VOICE TEST STARTING`);
      console.log(`Voice Type: ${voiceType}`);
      console.log(`Tone: ${tone}`);
      console.log(`Available voices count: ${this.voices.length}`);
      
      const voice = this.getBestVoice(voiceType, tone);
      const params = this.getVoiceParameters(tone, voiceType);
      
      console.log(`Selected voice: ${voice?.name || 'default'}`);
      console.log(`Voice parameters:`, params);
      
      const result = await this.speak(text, { voiceType, tone });
      console.log(`✅ Voice test successful: ${voiceType} ${tone}`);
      return result;
    } catch (error) {
      console.error(`❌ Voice test failed: ${voiceType} ${tone}`, error);
      throw error;
    }
  }

  // Debug available voices
  debugVoices() {
    console.log('\n🔍 AVAILABLE VOICES DEBUG:');
    console.log(`Total voices: ${this.voices.length}`);
    
    this.voices.forEach((voice, index) => {
      console.log(`${index + 1}. "${voice.name}" (${voice.lang}) - Local: ${voice.localService}`);
    });
    
    // Test voice detection
    console.log('\n🎯 VOICE DETECTION TEST:');
    ['female', 'male', 'neutral'].forEach(voiceType => {
      const voice = this.getBestVoice(voiceType, 'energetic');
      console.log(`${voiceType}: ${voice?.name || 'None found'}`);
    });
  }
}

// Create singleton instance
const voiceSynthesis = new VoiceSynthesisService();

export default voiceSynthesis;
