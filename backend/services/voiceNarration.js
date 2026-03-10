// AI Voice Narration Service - Enhanced with Real Voice Configurations
const voiceNarration = {
  generate(text, options = {}) {
    const { voice = 'female', tone = 'energetic' } = options;

    // Enhanced voice configurations for natural speech
    const voiceConfigs = {
      female: {
        energetic: {
          rate: 1.1,
          pitch: 1.2,
          volume: 0.9,
          lang: 'en-US',
          voiceName: 'Microsoft Zira Desktop - English (United States)',
          description: 'Upbeat female voice with higher pitch and faster pace'
        },
        professional: {
          rate: 0.9,
          pitch: 1.0,
          volume: 0.8,
          lang: 'en-US',
          voiceName: 'Microsoft Zira Desktop - English (United States)',
          description: 'Confident female voice with moderate pace'
        },
        casual: {
          rate: 1.0,
          pitch: 1.1,
          volume: 0.85,
          lang: 'en-US',
          voiceName: 'Microsoft Zira Desktop - English (United States)',
          description: 'Friendly female voice with natural conversational tone'
        }
      },
      male: {
        energetic: {
          rate: 1.15,
          pitch: 0.9,
          volume: 0.9,
          lang: 'en-US',
          voiceName: 'Microsoft David Desktop - English (United States)',
          description: 'Dynamic male voice with enthusiastic delivery'
        },
        professional: {
          rate: 0.85,
          pitch: 0.8,
          volume: 0.8,
          lang: 'en-US',
          voiceName: 'Microsoft David Desktop - English (United States)',
          description: 'Authoritative male voice with steady pace'
        },
        casual: {
          rate: 1.0,
          pitch: 0.9,
          volume: 0.85,
          lang: 'en-US',
          voiceName: 'Microsoft David Desktop - English (United States)',
          description: 'Approachable male voice with friendly tone'
        }
      },
      neutral: {
        energetic: {
          rate: 1.1,
          pitch: 1.0,
          volume: 0.9,
          lang: 'en-US',
          voiceName: 'Microsoft Mark Desktop - English (United States)',
          description: 'Neutral voice with energetic delivery'
        },
        professional: {
          rate: 0.9,
          pitch: 1.0,
          volume: 0.8,
          lang: 'en-US',
          voiceName: 'Microsoft Mark Desktop - English (United States)',
          description: 'Neutral professional voice with clear articulation'
        },
        casual: {
          rate: 1.0,
          pitch: 1.0,
          volume: 0.85,
          lang: 'en-US',
          voiceName: 'Microsoft Mark Desktop - English (United States)',
          description: 'Neutral conversational voice'
        }
      }
    };

    // Enhanced narration scripts based on tone
    const narrationScripts = {
      energetic: `🎯 Exciting news! ${text} This is your moment to shine – don't wait, experience it today!`,
      professional: `${text} – engineered for excellence and designed to deliver outstanding results.`,
      casual: `Hey! You've got to check this out – ${text}. It's pretty amazing, trust me!`
    };

    const config = voiceConfigs[voice]?.[tone] || voiceConfigs.female.energetic;
    
    return {
      narration_text: narrationScripts[tone] || narrationScripts.energetic,
      voice_type: voice,
      tone,
      voice_config: config,
      duration_estimate: Math.ceil(text.split(' ').length / 2.5) + 's',
      audio_url: null,
      status: 'ready_for_synthesis',
      message: `Voice configuration prepared for ${voice} ${tone} voice. Use client-side TTS for natural speech.`
    };
  }
};

module.exports = voiceNarration;
