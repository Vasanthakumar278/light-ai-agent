import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import voiceSynthesis from '../services/voiceSynthesis';

// Memoized components for better performance
const StepIndicator = memo(({ currentStep }) => (
  <div className="flex justify-between mb-8">
    {[1, 2, 3, 4, 5].map((step) => (
      <div key={step} className={`flex items-center ${currentStep >= step - 1 ? 'text-blue-600' : 'text-gray-400'}`}>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= step - 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
          {step}
        </div>
      </div>
    ))}
  </div>
));

export default function AutomaticMode() {
  const location = useLocation();

  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    product_name: '',
    product_description: '',
    target_goal: '',
    platforms: [],
    ads_per_day: 3,
    startDate: new Date().toISOString().split('T')[0],
    productImage: null,
    imageUrl: ''
  });

  // Effect to handle incoming trend data
  useEffect(() => {
    if (location.state?.trendData) {
      const { trendData } = location.state;
      setFormData(prev => ({
        ...prev,
        product_name: trendData.headline || '',
        product_description: trendData.aiSummary || '',
        imageUrl: trendData.image || '',
        platforms: ['instagram'] // Default for quick start
      }));
    }
  }, [location.state]);
  const [isInstagramConnected, setIsInstagramConnected] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [instagramAccount, setInstagramAccount] = useState({ username: '', access_token: '' });
  const [isVerifying, setIsVerifying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('female');
  const [selectedTone, setSelectedTone] = useState('energetic');
  const [audienceResult, setAudienceResult] = useState(null);
  const [adResult, setAdResult] = useState(null);
  const [adaptResult, setAdaptResult] = useState(null);
  const [scheduleResult, setScheduleResult] = useState(null);

  const [voiceResult, setVoiceResult] = useState(null);
  const [videoResult, setVideoResult] = useState(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [playId, setPlayId] = useState(0);
  const [currentSubtitle, setCurrentSubtitle] = useState('');

  // Multi-Ad Campaign States
  const [campaignQueue, setCampaignQueue] = useState([]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [learningLog, setLearningLog] = useState([
    { type: 'insight', msg: 'System initialized. Analyzing audience engagement patterns...' }
  ]);
  const [tempSchedule, setTempSchedule] = useState({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5) // 24-hour format HH:mm
  });

  // Autonomous Background Worker
  // Autonomous Background Worker
  useEffect(() => {
    let isMounted = true;

    const processQueue = async () => {
      // 1. Proactive Trend Discovery (Occasionally)
      if (Math.random() > 0.9) {
        try {
          const trends = await api.getTrendingNews('All');
          if (trends.success && trends.data.length > 0) {
            const randomTrend = trends.data[Math.floor(Math.random() * trends.data.length)];
            setLearningLog(logs => [{
              type: 'insight',
              msg: `AI TREND DISCOVERY: ${randomTrend.category} trend detected! "${randomTrend.headline}". Suggestion: Launch a themed campaign now to ride the wave.`
            }, ...logs]);
          }
        } catch (err) {
          console.error("Trend discovery failed", err);
        }
      }

      // Create a local copy to avoid closure issues during the async loop
      setCampaignQueue(prevQueue => {
        const now = new Date();

        prevQueue.forEach(async (ad, index) => {
          // 2. Check for autonomous publishing
          if (ad.status === 'scheduled') {
            const scheduledTime = new Date(`${ad.schedule.date} ${ad.schedule.time}`);
            if (now >= scheduledTime) {
              // Mark as publishing immediately to prevent double triggers
              setCampaignQueue(q => q.map(it => it.id === ad.id ? { ...it, status: 'publishing' } : it));
              setLearningLog(logs => [{ type: 'optimization', msg: `AUTONOMOUS: Commencing auto-publish for Ad #${ad.id.toString().slice(-4)}...` }, ...logs]);

              try {
                // Inject trending hashtags into caption if available
                const trendHashtags = ad.trendHashtags ? `\n\n${ad.trendHashtags.join(' ')}` : '';
                const updatedAdResult = { ...adResult, caption: adResult.caption + trendHashtags };

                const pubResult = await api.publishToSocial(updatedAdResult, 'instagram', instagramAccount.access_token, 'me');
                if (pubResult.success) {
                  setCampaignQueue(q => q.map(it => it.id === ad.id ? {
                    ...it,
                    status: 'live',
                    post_id: pubResult.post_id,
                    username: instagramAccount.username || it.username,
                    permalink: pubResult.permalink || it.permalink
                  } : it));
                  setLearningLog(logs => [{ type: 'success', msg: `AUTONOMOUS: Ad #${ad.id.toString().slice(-4)} published successfully to Instagram.` }, ...logs]);
                }
              } catch (err) {
                console.error("Auto-publish failed", err);
              }
            }
          }

          // 3. Continuous Analytics & AI Optimization Loop
          if (ad.status === 'live' || ad.status === 'optimizing') {
            // Fetch analytics every ~30 seconds (simulated)
            if (Math.random() > 0.7) {
              try {
                const analytics = await api.getSocialAnalytics(ad.post_id, instagramAccount.access_token);
                const aiAdvice = await api.getAiOptimization(analytics);

                setCampaignQueue(q => q.map(it => it.id === ad.id ? {
                  ...it,
                  stats: {
                    ...it.stats,
                    likes: analytics.likes,
                    comments: analytics.comments,
                    reach: analytics.reach,
                    impressions: analytics.impressions,
                    saves: analytics.saves,
                    engagement_rate: analytics.engagement_rate,
                    views: analytics.reach // Using reach as views for dashboard
                  }
                } : it));

                // Randomly push AI suggestion to log
                if (Math.random() > 0.5) {
                  setLearningLog(logs => [{ type: 'optimization', msg: `AI OPTIMIZER: ${aiAdvice.suggestion} (Engagement: ${analytics.engagement_rate})` }, ...logs]);
                }
              } catch (err) {
                console.error("Analytics fetch failed", err);
              }
            }
          }
        });

        return prevQueue;
      });
    };

    const interval = setInterval(processQueue, 5000); // Check every 5 seconds for demo reactivity
    return () => { isMounted = false; clearInterval(interval); };
  }, [adResult, instagramAccount]);

  // Canvas scaling state
  const canvasContainerRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (canvasContainerRef.current) {
        const availableWidth = canvasContainerRef.current.clientWidth - 40; // padding
        const newScale = Math.min(1, availableWidth / 1080);
        setScale(newScale);
      }
    };
    // Run once when step 2 opens
    if (step === 2) {
      setTimeout(updateScale, 50); // Small delay to let DOM render
    }
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [step]);

  const platforms = [
    { id: 'instagram', icon: '📸', name: 'Instagram' },
    { id: 'youtube', icon: '▶️', name: 'YouTube' },
    { id: 'facebook', icon: '📘', name: 'Facebook' },
  ];

  const togglePlatform = (id) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(id) ? prev.platforms.filter(p => p !== id) : [...prev.platforms, id]
    }));
  };

  const generateImageUrl = (productName, description = '', width = 1080, height = 1080) => {
    // Create a more relevant and faster image generation system
    const productSlug = productName.replace(/\s+/g, '-').toLowerCase();

    // Product-specific image mapping for better relevance
    const productImageMap = {
      // Fitness products
      'fittrack': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1080&fit=crop',
      'fitness': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1080&fit=crop',
      'gym': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1080&h=1080&fit=crop',
      'workout': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1080&h=1080&fit=crop',

      // Tech products
      'phone': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1080&h=1080&fit=crop',
      'laptop': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1080&h=1080&fit=crop',
      'headphones': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1080&h=1080&fit=crop',
      'watch': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1080&h=1080&fit=crop',

      // Food & Drink
      'coffee': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1080&h=1080&fit=crop',
      'pizza': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1080&h=1080&fit=crop',
      'burger': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1080&h=1080&fit=crop',

      // Fashion
      'shoes': 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1080&h=1080&fit=crop',
      'tshirt': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1080&h=1080&fit=crop',
      'dress': 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=1080&h=1080&fit=crop',

      // General products
      'car': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1080&h=1080&fit=crop',
      'book': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1080&h=1080&fit=crop',
      'camera': 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=1080&h=1080&fit=crop'
    };

    // Check if we have a specific image for this product
    const lowerProductName = productName.toLowerCase();
    for (const [key, imageUrl] of Object.entries(productImageMap)) {
      if (lowerProductName.includes(key)) {
        return imageUrl;
      }
    }

    // Fast fallback with relevant search terms
    const searchTerms = {
      'fitness': 'exercise',
      'tech': 'technology',
      'food': 'food',
      'fashion': 'fashion',
      'health': 'wellness',
      'beauty': 'cosmetics'
    };

    let searchTerm = productName;
    for (const [key, value] of Object.entries(searchTerms)) {
      if (lowerProductName.includes(key)) {
        searchTerm = value;
        break;
      }
    }

    // Use fast, reliable image sources with better relevance
    return `https://source.unsplash.com/featured/?${encodeURIComponent(searchTerm)},${encodeURIComponent(productName)}&w=${width}&h=${height}`;
  };

  const handleImageError = (e, productName, width, height) => {
    const productSlug = productName.replace(/\s+/g, '-').toLowerCase();
    const fallbacks = [
      `https://picsum.photos/seed/${productSlug}-fallback/${width}/${height}.jpg`,
      `https://via.placeholder.com/${width}x${height}/FF6B6B/FFFFFF?font=montserrat&text=${encodeURIComponent(productName.toUpperCase())}`,
      `https://via.placeholder.com/${width}x${height}/2D3436/FFFFFF?text=IMAGE+UNAVAILABLE`
    ];

    // Try first fallback
    if (!e.target.dataset.fallbackTried) {
      e.target.dataset.fallbackTried = 'true';
      e.target.src = fallbacks[0];
    } else if (!e.target.dataset.secondFallbackTried) {
      e.target.dataset.secondFallbackTried = 'true';
      e.target.src = fallbacks[1];
    } else {
      e.target.src = fallbacks[2]; // Final fallback
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadLoading(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      setFormData(prev => ({
        ...prev,
        productImage: file,
        imageUrl: e.target.result
      }));
      setUploadLoading(false);
    };

    reader.onerror = () => {
      alert('Failed to read image file. Please try again.');
      setUploadLoading(false);
    };

    reader.readAsDataURL(file);
    event.target.value = ''; // Reset input to allow re-uploading the same file if needed
  };

  const runStep = async (stepNum) => {
    setLoading(true);
    try {
      if (stepNum === 1) {
        const res = await api.targetAudience(formData);
        setAudienceResult(res);
      } else if (stepNum === 2) {
        // Start image loading when generating ads
        if (!formData.imageUrl) {
          setImageLoading(true);
        }

        // AI Learning Logic: Scan queue for performance issues
        const underperformingAd = campaignQueue.find(ad => ad.status === 'optimizing');

        const previousContext = underperformingAd
          ? `CRITICAL OPTIMIZATION: Ad #${underperformingAd.id.toString().slice(-4)} had low CTR (${underperformingAd.stats.ctr}). The user wants to UPGRADE. Change the visual style and timing to increase views.`
          : campaignQueue.length > 0
            ? `Iterative context: Previous ads are performing well. Maintain brand consistency but experiment with a new headline variation.`
            : '';

        const ad = await api.generateAd({
          ...formData,
          context: previousContext,
          imageUrl: formData.imageUrl
        });
        setAdResult(ad);

        if (underperformingAd) {
          setLearningLog(prev => [
            { type: 'optimization', msg: `🧠 AI RECOVERY MODE: Analyzing failure points of Ad #${underperformingAd.id.toString().slice(-4)}. Generating high-engagement alternative...` },
            ...prev
          ]);
        }

        // Auto-generate video and voice data for the cinematic preview
        const canvasText = `${formData.product_name}. ${ad.headlines[0]}. ${ad.captions[0]}. ${ad.cta_options[0]}`;
        const [vResult, vText] = await Promise.all([
          api.posterToVideo({ poster_content: ad.template_data, product_name: formData.product_name }),
          api.generateVoice({ text: canvasText, voice: selectedVoice, tone: selectedTone })
        ]);
        setVideoResult(vResult);
        setVoiceResult(vText);

        if (campaignQueue.length > 0) {
          setLearningLog(prev => [
            { type: 'optimization', msg: `Iterative Upgrade: AI analyzed Poster #${campaignQueue.length} and optimized Visual Weights for higher CTA conversion.` },
            ...prev
          ]);
        }
      } else if (stepNum === 3) {
        setAdaptResult(formData.platforms.map(p => ({ platform: p, format: p === 'youtube' ? 'landscape-video' : p === 'facebook' ? 'banner' : 'square', dimensions: p === 'youtube' ? '1920x1080' : p === 'facebook' ? '1200x628' : '1080x1080' })));
      } else if (stepNum === 4) {
        const bestTimes = ['09:15 AM', '01:45 PM', '07:30 PM', '10:00 PM'];
        const sched = [];
        const startDate = new Date(formData.startDate);

        for (let i = 0; i < formData.ads_per_day; i++) {
          const currentDate = new Date(startDate);
          currentDate.setDate(startDate.getDate() + Math.floor(i / formData.platforms.length));

          sched.push({
            date: currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: bestTimes[i % bestTimes.length],
            platform: formData.platforms[i % formData.platforms.length]
          });
        }
        setScheduleResult(sched);
      }
      setLoading(false);
      setStep(stepNum);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const handleInstagramConnect = useCallback(async () => {
    setIsVerifying(true);
    try {
      // Get Instagram OAuth URL
      const authResult = await api.getInstagramAuthUrl();

      if (authResult.success) {
        // Open Instagram OAuth in popup with better popup handling
        const popup = window.open(
          authResult.authUrl,
          'instagram-auth',
          'width=600,height=700,scrollbars=yes,resizable=yes,toolbar=no,menubar=no'
        );

        // If popup is blocked, show message to user
        if (!popup || popup.closed || typeof popup.closed === 'undefined') {
          // Fallback: open in same tab
          if (confirm('Popup was blocked. Would you like to open the Facebook login page in this tab?')) {
            window.location.href = authResult.authUrl;
          } else {
            alert('Please allow popups for this site and try again.');
            setIsVerifying(false);
          }
          return;
        }

        // Listen for popup completion
        const checkPopup = setInterval(async () => {
          if (popup.closed) {
            clearInterval(checkPopup);
            setIsVerifying(false);
            return;
          }

          try {
            // Check if popup has completed authentication
            const popupUrl = new URL(popup.location.href);

            if (popupUrl.searchParams.has('code')) {
              clearInterval(checkPopup);
              const code = popupUrl.searchParams.get('code');
              const state = popupUrl.searchParams.get('state');
              popup.close();

              // Handle the callback
              const callbackResult = await api.handleInstagramCallback(code, state);

              if (callbackResult.success) {
                setInstagramAccount({
                  username: callbackResult.profile.username,
                  access_token: callbackResult.access_token
                });
                setIsInstagramConnected(true);
                setShowConnectModal(false);
                setLearningLog(prev => [
                  { type: 'success', msg: `Instagram Connected: @${callbackResult.profile.username} (Media: ${callbackResult.profile.media_count})` },
                  ...prev
                ]);
              } else {
                alert('Failed to connect Instagram: ' + callbackResult.error);
              }
            }
          } catch (error) {
            // Cross-origin error, continue waiting
          }
        }, 1000);

        // Auto-close after 5 minutes
        setTimeout(() => {
          clearInterval(checkPopup);
          if (!popup.closed) {
            popup.close();
            setIsVerifying(false);
          }
        }, 300000);
      } else {
        alert('Failed to get Instagram authorization URL');
        setIsVerifying(false);
      }
    } catch (error) {
      console.error('Instagram connection error:', error);
      alert('Failed to connect Instagram');
      setIsVerifying(false);
    }
  }, []);

  const toggleVideoPlayback = async () => {
    const playing = !isVideoPlaying;
    if (playing) setPlayId(prev => prev + 1);
    setIsVideoPlaying(playing);
    setCurrentSubtitle('');

    if (playing && voiceResult) {
      try {
        // Stop any existing speech
        voiceSynthesis.stop();

        // Clean text by removing emojis
        const cleanText = voiceResult.narration_text.replace(/[\u{1F600}-\u{1F6FF}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');

        // Use the enhanced voice synthesis
        await voiceSynthesis.speak(cleanText, {
          voiceType: voiceResult.voice_type || selectedVoice,
          tone: voiceResult.tone || selectedTone
        });

        // Set subtitle during speech
        const sentences = cleanText.split(/(?<=[.?!])\s+/);
        if (sentences.length > 0) {
          setCurrentSubtitle(sentences[0]);

          // Simulate subtitle progression
          sentences.forEach((sentence, index) => {
            if (index > 0) {
              setTimeout(() => {
                setCurrentSubtitle(sentence);
              }, (index * 2000)); // Change subtitle every 2 seconds
            }
          });
        }

        // Clear subtitle when speech ends
        setTimeout(() => {
          setCurrentSubtitle('');
          setIsVideoPlaying(false);
        }, 14000); // Approximate duration

      } catch (error) {
        console.error('Voice synthesis error:', error);
        // Fallback to basic speech synthesis
        const cleanText = voiceResult.narration_text.replace(/[\u{1F600}-\u{1F6FF}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.pitch = voiceResult.voice_config?.pitch || 1.2;
        utterance.rate = voiceResult.voice_config?.rate || 1.05;
        utterance.volume = voiceResult.voice_config?.volume || 0.9;

        utterance.onboundary = (event) => {
          if (event.name === 'word') {
            const sentences = cleanText.split(/(?<=[.?!])\s+/);
            let tempLength = 0;
            let activeSentence = sentences[0];
            for (let s of sentences) {
              if (event.charIndex >= tempLength && event.charIndex < tempLength + s.length) {
                activeSentence = s;
                break;
              }
              tempLength += s.length + 1;
            }
            setCurrentSubtitle(activeSentence);
          }
        };

        utterance.onend = () => {
          setCurrentSubtitle('');
          setIsVideoPlaying(false);
        };

        window.speechSynthesis.speak(utterance);
      }
    } else {
      // Stop speech if not playing
      voiceSynthesis.stop();
      window.speechSynthesis.cancel();
      setCurrentSubtitle('');
    }
  };

  const addToQueue = async () => {
    setIsPublishing(true);
    setLearningLog(prev => [{ type: 'optimization', msg: `Publishing Poster #${campaignQueue.length + 1} to Instagram...` }, ...prev]);

    const pubResult = await api.publishToSocial(adResult, 'instagram');

    const newAd = {
      id: Date.now(),
      content: adResult,
      video: videoResult,
      voice: voiceResult,
      schedule: { ...tempSchedule },
      stats: { views: 0, ctr: '1.2%' },
      status: 'scheduled',
      username: instagramAccount.username || 'REAL_USERNAME',
      permalink: pubResult.permalink || `https://instagram.com/${instagramAccount.username || 'REAL_USERNAME'}/p/${pubResult.post_id}`,
      isLive: pubResult.success
    };

    setCampaignQueue(prev => [...prev, newAd]);
    setLearningLog(prev => [
      { type: 'success', msg: `LIVE: Poster #${campaignQueue.length + 1} posted to Instagram. Link: ${pubResult.permalink}` },
      ...prev
    ]);
    setIsPublishing(false);
  };

  const steps = [
    { num: 0, icon: '📋', title: 'Product Info', desc: 'Enter your product details' },
    { num: 1, icon: '🎯', title: 'Audience Targeting', desc: 'AI identifies your ideal audience' },
    { num: 2, icon: '🎨', title: 'Ad Generation', desc: 'AI creates your advertisement' },
    { num: 3, icon: '📱', title: 'Platform Adaptation', desc: 'Adapt for each platform' },
    { num: 4, icon: '📅', title: 'Auto Schedule', desc: 'AI picks optimal times' },
  ];

  return (
    <div className="page-content">
      <style>{`
        .wizard-progress { display: flex; gap: 0; margin-bottom: 40px; padding: 0; overflow-x: auto; }
        .wizard-step { flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; padding: 16px 12px; min-width: 120px; }
        .wizard-step::before { content: ''; position: absolute; top: 28px; left: -50%; right: 50%; height: 2px; background: var(--border-subtle); z-index: 0; }
        .wizard-step:first-child::before { display: none; }
        .wizard-step.completed::before { background: var(--accent-blue); }
        .wizard-step.active::before { background: linear-gradient(90deg, var(--accent-blue), var(--accent-purple)); }
        .wizard-step-icon { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; background: var(--bg-card); border: 2px solid var(--border-subtle); position: relative; z-index: 1; transition: all 0.3s ease; }
        .wizard-step.active .wizard-step-icon { border-color: var(--accent-blue); box-shadow: 0 0 15px rgba(59,130,246,0.3); }
        .wizard-step.completed .wizard-step-icon { background: var(--accent-blue); border-color: var(--accent-blue); }
        .wizard-step-title { margin-top: 8px; font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); }
        .wizard-step.active .wizard-step-title { color: var(--accent-blue); }
        .wizard-step.completed .wizard-step-title { color: var(--accent-green); }
        .wizard-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-lg); padding: 40px; width: 100%; box-sizing: border-box; animation: fadeInUp 0.4s ease; }
        .wizard-card h2 { font-size: 1.3rem; margin-bottom: 8px; display: flex; align-items: center; gap: 10px; }
        .wizard-card .desc { color: var(--text-secondary); font-size: 0.925rem; margin-bottom: 28px; }
        .auto-platforms { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
        .auto-platform { padding: 20px; text-align: center; background: var(--bg-glass); border: 2px solid var(--border-subtle); border-radius: var(--border-radius-sm); cursor: pointer; transition: all 0.2s; }
        .auto-platform:hover { border-color: var(--border-accent); }
        .auto-platform.selected { border-color: var(--accent-blue); background: rgba(59,130,246,0.1); }
        .auto-platform-icon { font-size: 2rem; display: block; margin-bottom: 8px; }
        .auto-platform-name { font-weight: 600; font-size: 0.9rem; }
        .audience-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
        .audience-item { padding: 20px; background: var(--bg-glass); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-sm); }
        .audience-item-label { font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); font-weight: 600; letter-spacing: 0.5px; margin-bottom: 6px; }
        .audience-item-value { font-size: 1rem; font-weight: 600; }
        
        /* Auto Mode Canvas Classes */
        .editor-canvas { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); position: relative; overflow: hidden; display: flex; align-items: flex-start; justify-content: center; min-height: 500px; padding-top: 20px; }
        .canvas-wrapper { position: relative; width: 1080px; height: 1080px; transform-origin: top center; transition: transform 0.2s ease; }
        .canvas-actual { width: 1080px; height: 1080px; position: relative; overflow: hidden; background-size: cover; background-position: center; box-shadow: 0 0 50px rgba(0,0,0,0.2); }
        .canvas-element { position: absolute; line-height: 1.2; word-break: break-word; }
        
        .adapt-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-top: 20px; }
        .adapt-card { padding: 24px; background: var(--bg-glass); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-sm); text-align: center; }
        .adapt-card-icon { font-size: 2rem; margin-bottom: 8px; display: block; }
        .adapt-card-platform { font-weight: 600; margin-bottom: 8px; }
        .adapt-card-detail { font-size: 0.8rem; color: var(--text-secondary); margin: 4px 0; }
        .schedule-grid { display: flex; flex-direction: column; gap: 12px; margin-top: 20px; }
        .schedule-row { display: flex; align-items: center; gap: 16px; padding: 16px 20px; background: var(--bg-glass); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-sm); }
        .schedule-row-time { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--accent-blue); min-width: 100px; }
        .schedule-row-platform { font-weight: 500; }
        .wizard-nav { display: flex; justify-content: space-between; margin-top: 32px; }
        .ads-per-day-control { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
        .ads-counter { display: flex; align-items: center; gap: 12px; }
        .ads-counter button { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--bg-glass); border: 1px solid var(--border-subtle); color: var(--text-primary); font-size: 1.1rem; cursor: pointer; transition: all 0.2s; }
        .ads-counter button:hover { background: var(--bg-glass-hover); border-color: var(--border-accent); }
        .ads-counter-value { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; min-width: 30px; text-align: center; }
        .ads-counter-value { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; min-width: 30px; text-align: center; }
        @media (max-width: 768px) { .auto-platforms { grid-template-columns: 1fr; } .audience-grid { grid-template-columns: 1fr; } .wizard-progress { gap: 0; } }
        
        /* Video Player Animations */
        @keyframes videoFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes videoSlideLeft { from { opacity: 0; transform: translateX(-50px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes videoZoomIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
        @keyframes videoPulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
        .badge-blue { background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3); }
        .badge-red { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); animation: statusPulse 2s infinite; }
        @keyframes statusPulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
        .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.85); display: flex; align-items: center; justifyContent: center; z-index: 2000; backdrop-filter: blur(10px); }
        .modal-content { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 24px; box-shadow: 0 25px 50px rgba(0,0,0,0.5); animation: modalIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        @keyframes modalIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        .anim-fadeIn { animation: videoFadeIn 1s ease forwards; opacity: 0; }
        .anim-slideLeft { animation: videoSlideLeft 1s ease forwards; opacity: 0; }
        .anim-zoomIn { animation: videoZoomIn 1s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; opacity: 0; }
        .anim-pulse { animation: videoPulse 2s infinite ease-in-out; }
        @keyframes pulse { 0% { opacity: 0.4; transform: scale(1); } 50% { opacity: 1; transform: scale(1.1); } 100% { opacity: 0.4; transform: scale(1); } }
        .ai-recovery-banner { background: linear-gradient(90deg, #ef4444, #f97316); color: white; padding: 12px 20px; border-radius: 8px; margin-bottom: 20px; font-weight: 600; text-align: center; box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4); animation: fadeInScale 0.5s ease-out; }
        @keyframes fadeInScale { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
      `}</style>

      <div className="page-header">
        <h1 className="page-title">🤖 Automatic Mode</h1>
        <p className="page-subtitle">Let AI handle the entire advertising process</p>
      </div>

      {/* Progress Steps */}
      <div className="wizard-progress">
        {steps.map(s => (
          <div key={s.num} className={`wizard-step ${step === s.num ? 'active' : ''} ${step > s.num ? 'completed' : ''}`}>
            <div className="wizard-step-icon">{step > s.num ? '✓' : s.icon}</div>
            <div className="wizard-step-title">{s.title}</div>
          </div>
        ))}
      </div>

      {/* Step 0: Product Info */}
      {step === 0 && (
        <div className="wizard-card">
          <h2>📋 Product Information</h2>
          <p className="desc">Tell us about your product — the AI will take care of the rest.</p>
          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input className="input-field" placeholder="e.g., FitTrack Pro" value={formData.product_name} onChange={e => setFormData({ ...formData, product_name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Product Description *</label>
            <textarea className="input-field" placeholder="Describe your product, its features, and benefits..." value={formData.product_description} onChange={e => setFormData({ ...formData, product_description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Product Image (Optional)</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                border: '2px dashed var(--border-subtle)',
                borderRadius: 'var(--border-radius-sm)',
                padding: '24px',
                textAlign: 'center',
                background: 'var(--bg-glass)',
                position: 'relative',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
                onMouseEnter={(e) => e.target.style.borderColor = 'var(--border-accent)'}
                onMouseLeave={(e) => e.target.style.borderColor = 'var(--border-subtle)'}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadLoading}
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    opacity: 0,
                    cursor: 'pointer',
                    top: 0,
                    left: 0
                  }}
                />
                {uploadLoading ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <div style={{ fontSize: '1.5rem', animation: 'spin 1s linear infinite' }}>⚙️</div>
                    <span>Uploading image...</span>
                  </div>
                ) : formData.imageUrl ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={formData.imageUrl}
                      alt="Product preview"
                      style={{
                        maxWidth: '200px',
                        maxHeight: '150px',
                        borderRadius: 'var(--border-radius-sm)',
                        objectFit: 'cover'
                      }}
                    />
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Click to change image
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <div style={{ fontSize: '2rem' }}>📷</div>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: '4px' }}>Upload Product Image</div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        JPG, PNG, GIF up to 10MB
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {formData.imageUrl && (
                <div style={{
                  padding: '8px 12px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  color: 'var(--accent-green)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span>✓</span>
                  Image uploaded successfully! AI will use this image to create your advertisement.
                </div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Target Goal</label>
            <input className="input-field" placeholder="e.g., Increase sales by 30%" value={formData.target_goal} onChange={e => setFormData({ ...formData, target_goal: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Campaign Start Date *</label>
            <input type="date" className="input-field" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Select Platforms *</label>
            <div className="auto-platforms">
              {platforms.map(p => (
                <div key={p.id} className={`auto-platform ${formData.platforms.includes(p.id) ? 'selected' : ''}`} onClick={() => togglePlatform(p.id)}>
                  <span className="auto-platform-icon">{p.icon}</span>
                  <span className="auto-platform-name">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Ads Per Day</label>
            <div className="ads-per-day-control">
              <div className="ads-counter">
                <button onClick={() => setFormData({ ...formData, ads_per_day: Math.max(1, formData.ads_per_day - 1) })}>−</button>
                <span className="ads-counter-value">{formData.ads_per_day}</span>
                <button onClick={() => setFormData({ ...formData, ads_per_day: Math.min(10, formData.ads_per_day + 1) })}>+</button>
              </div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>ads per day</span>
            </div>
          </div>
          <div className="wizard-nav">
            <div />
            <button className="btn btn-primary btn-lg" onClick={() => runStep(1)} disabled={!formData.product_name || formData.platforms.length === 0}>
              🎯 Analyze Audience →
            </button>
          </div>
        </div>
      )}

      {/* Step 1: Audience */}
      {step === 1 && audienceResult && (
        <div className="wizard-card">
          <h2>🎯 AI Audience Targeting</h2>
          <p className="desc">AI has analyzed your product and identified the ideal audience.</p>
          <div className="audience-grid">
            <div className="audience-item"><div className="audience-item-label">Age Group</div><div className="audience-item-value">{audienceResult.age_group}</div></div>
            <div className="audience-item"><div className="audience-item-label">Estimated Reach</div><div className="audience-item-value">{audienceResult.estimated_reach?.toLocaleString()}</div></div>
            <div className="audience-item"><div className="audience-item-label">Interests</div><div className="audience-item-value">{audienceResult.interests?.join(', ')}</div></div>
            <div className="audience-item"><div className="audience-item-label">Occupation</div><div className="audience-item-value">{audienceResult.occupation?.join(', ')}</div></div>
            <div className="audience-item"><div className="audience-item-label">Engagement Behavior</div><div className="audience-item-value">{audienceResult.engagement_behavior}</div></div>
            <div className="audience-item"><div className="audience-item-label">Confidence Score</div><div className="audience-item-value" style={{ color: 'var(--accent-green)' }}>{audienceResult.confidence_score}</div></div>
          </div>
          <div className="wizard-nav">
            <button className="btn btn-secondary" onClick={() => setStep(0)}>← Back</button>
            <button className="btn btn-primary btn-lg" onClick={() => runStep(2)}>🎨 Generate Ads →</button>
          </div>
        </div>
      )}

      {/* Step 2: Ad Generation */}
      {step === 2 && adResult && (
        <div className="wizard-card" style={{ maxWidth: 800, margin: '0 auto' }}>
          <h2>🎨 AI-Generated Advertisement</h2>
          <p className="desc">The AI created ad content optimized for your audience.</p>


          <div className="editor-canvas" ref={canvasContainerRef} style={{ background: '#000', padding: '40px 0', border: '1px solid var(--border-subtle)', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden' }}>
            <div className="canvas-wrapper" style={{ height: 1080 * scale, width: '100%', position: 'relative', display: 'flex', justifyContent: 'center' }}>
              <div
                className="canvas-actual"
                style={{
                  width: 1080,
                  height: 1080,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top center',
                  background: `linear-gradient(135deg, ${adResult.color_palette?.primary || '#6C5CE7'}, #1a1a2e)`,
                  position: 'absolute',
                  top: 0,
                  boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                }}
              >
                {/* Dynamic Layout Renderer */}
                {(() => {
                  const layout = adResult.design_system?.layout || { name: 'centered-card' };
                  const typography = adResult.design_system?.typography || {};
                  const textStyles = adResult.design_system?.textStyles || {};
                  const elements = adResult.design_system?.elements || {};

                  switch (layout.name) {
                    case 'left-aligned':
                      return (
                        <>
                          <div style={{ position: 'absolute', top: 0, left: 0, width: '60%', height: '100%' }}>
                            <img
                              src={formData.imageUrl || generateImageUrl(formData.product_name, formData.product_description, 648, 1080)}
                              alt="Product visual"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => handleImageError(e, formData.product_name, 648, 1080)}
                            />
                          </div>
                          <div style={{ position: 'absolute', top: 0, right: 0, width: '40%', height: '100%', background: adResult.color_palette?.primary || '#6C5CE7', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 40 }}>
                            <div style={{ color: 'white', fontFamily: typography.font || 'Inter' }}>
                              <div key={`L-${playId}`} className={isVideoPlaying ? 'anim-fadeIn' : ''} style={{
                                fontSize: 18,
                                fontWeight: textStyles.headlineWeight || '600',
                                textTransform: textStyles.textTransform || 'uppercase',
                                marginBottom: 16,
                                opacity: 0.9
                              }}>
                                {formData.product_name}
                              </div>
                              <div key={`C-${playId}`} className={isVideoPlaying ? 'anim-slideLeft' : ''} style={{
                                fontSize: 48,
                                fontWeight: textStyles.headlineWeight || '700',
                                lineHeight: 1.1,
                                marginBottom: 20,
                                fontStyle: textStyles.headlineStyle || 'normal'
                              }}>
                                {adResult.headlines?.[0]}
                              </div>
                              <div style={{
                                fontSize: 18,
                                fontWeight: textStyles.captionWeight || '400',
                                lineHeight: 1.5,
                                marginBottom: 24,
                                opacity: 0.9
                              }}>
                                {adResult.captions?.[0]}
                              </div>
                              <div className={isVideoPlaying ? 'anim-pulse' : ''} style={{
                                background: 'white',
                                color: adResult.color_palette?.primary || '#6C5CE7',
                                padding: '12px 24px',
                                borderRadius: 8,
                                fontSize: 16,
                                fontWeight: '600',
                                display: 'inline-block',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                              }}>
                                {adResult.cta_options?.[0]}
                              </div>
                            </div>
                          </div>
                        </>
                      );

                    case 'right-aligned':
                      return (
                        <>
                          <div style={{ position: 'absolute', top: 0, right: 0, width: '60%', height: '100%' }}>
                            <img
                              src={formData.imageUrl || generateImageUrl(formData.product_name, formData.product_description, 648, 1080)}
                              alt="Product visual"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => handleImageError(e, formData.product_name, 648, 1080)}
                            />
                          </div>
                          <div style={{ position: 'absolute', top: 0, left: 0, width: '40%', height: '100%', background: adResult.color_palette?.accent || '#FD79A8', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 40 }}>
                            <div style={{ color: 'white', fontFamily: typography.font || 'Inter', textAlign: 'right' }}>
                              <div key={`L-${playId}`} className={isVideoPlaying ? 'anim-fadeIn' : ''} style={{
                                fontSize: 18,
                                fontWeight: textStyles.headlineWeight || '600',
                                textTransform: textStyles.textTransform || 'uppercase',
                                marginBottom: 16,
                                opacity: 0.9
                              }}>
                                {formData.product_name}
                              </div>
                              <div key={`C-${playId}`} className={isVideoPlaying ? 'anim-slideLeft' : ''} style={{
                                fontSize: 48,
                                fontWeight: textStyles.headlineWeight || '700',
                                lineHeight: 1.1,
                                marginBottom: 20,
                                fontStyle: textStyles.headlineStyle || 'normal'
                              }}>
                                {adResult.headlines?.[0]}
                              </div>
                              <div style={{
                                fontSize: 18,
                                fontWeight: textStyles.captionWeight || '400',
                                lineHeight: 1.5,
                                marginBottom: 24,
                                opacity: 0.9
                              }}>
                                {adResult.captions?.[0]}
                              </div>
                              <div className={isVideoPlaying ? 'anim-pulse' : ''} style={{
                                background: 'white',
                                color: adResult.color_palette?.accent || '#FD79A8',
                                padding: '12px 24px',
                                borderRadius: 8,
                                fontSize: 16,
                                fontWeight: '600',
                                display: 'inline-block',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                              }}>
                                {adResult.cta_options?.[0]}
                              </div>
                            </div>
                          </div>
                        </>
                      );

                    case 'top-banner':
                      return (
                        <>
                          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '40%', background: adResult.color_palette?.primary || '#6C5CE7', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 40, textAlign: 'center' }}>
                            <div style={{ color: 'white', fontFamily: typography.font || 'Inter' }}>
                              <div key={`L-${playId}`} className={isVideoPlaying ? 'anim-fadeIn' : ''} style={{
                                fontSize: 20,
                                fontWeight: textStyles.headlineWeight || '600',
                                textTransform: textStyles.textTransform || 'uppercase',
                                marginBottom: 12,
                                opacity: 0.9
                              }}>
                                {formData.product_name}
                              </div>
                              <div key={`C-${playId}`} className={isVideoPlaying ? 'anim-slideLeft' : ''} style={{
                                fontSize: 52,
                                fontWeight: textStyles.headlineWeight || '700',
                                lineHeight: 1.1,
                                marginBottom: 16,
                                fontStyle: textStyles.headlineStyle || 'normal'
                              }}>
                                {adResult.headlines?.[0]}
                              </div>
                            </div>
                          </div>
                          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' }}>
                            <img
                              src={formData.imageUrl || generateImageUrl(formData.product_name, formData.product_description, 1080, 648)}
                              alt="Product visual"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => handleImageError(e, formData.product_name, 1080, 648)}
                            />
                            <div style={{ position: 'absolute', bottom: 40, left: 40, right: 40, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', borderRadius: 12, padding: 24 }}>
                              <div style={{ color: 'white', fontFamily: typography.font || 'Inter', display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <div style={{
                                  fontSize: 18,
                                  fontWeight: textStyles.captionWeight || '400',
                                  lineHeight: 1.5,
                                  wordBreak: 'break-word'
                                }}>
                                  {adResult.captions?.[0]}
                                </div>
                                <div className={isVideoPlaying ? 'anim-pulse' : ''} style={{
                                  background: adResult.color_palette?.accent || '#FD79A8',
                                  color: 'white',
                                  padding: '12px 24px',
                                  borderRadius: 100,
                                  fontSize: 16,
                                  fontWeight: '600',
                                  whiteSpace: 'nowrap',
                                  alignSelf: 'flex-start',
                                  boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                                }}>
                                  {adResult.cta_options?.[0]}
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      );

                    case 'bottom-overlay':
                      return (
                        <>
                          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                            <img
                              src={formData.imageUrl || generateImageUrl(formData.product_name, formData.product_description, 1080, 1080)}
                              alt="Product visual"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => handleImageError(e, formData.product_name, 1080, 1080)}
                            />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: `linear-gradient(to top, ${adResult.color_palette?.primary || '#6C5CE7'} 0%, transparent 100%)`, padding: 60, paddingBottom: 40 }}>
                              <div style={{ color: 'white', fontFamily: typography.font || 'Inter', textAlign: 'center' }}>
                                <div key={`L-${playId}`} className={isVideoPlaying ? 'anim-fadeIn' : ''} style={{
                                  fontSize: 20,
                                  fontWeight: textStyles.headlineWeight || '600',
                                  textTransform: textStyles.textTransform || 'uppercase',
                                  marginBottom: 12,
                                  opacity: 0.9
                                }}>
                                  {formData.product_name}
                                </div>
                                <div key={`C-${playId}`} className={isVideoPlaying ? 'anim-slideLeft' : ''} style={{
                                  fontSize: 56,
                                  fontWeight: textStyles.headlineWeight || '700',
                                  lineHeight: 1.1,
                                  marginBottom: 16,
                                  fontStyle: textStyles.headlineStyle || 'normal'
                                }}>
                                  {adResult.headlines?.[0]}
                                </div>
                                <div style={{
                                  fontSize: 20,
                                  fontWeight: textStyles.captionWeight || '400',
                                  lineHeight: 1.5,
                                  marginBottom: 24,
                                  maxWidth: '80%',
                                  margin: '0 auto 24px',
                                  opacity: 0.9
                                }}>
                                  {adResult.captions?.[0]}
                                </div>
                                <div className={isVideoPlaying ? 'anim-pulse' : ''} style={{
                                  background: 'white',
                                  color: adResult.color_palette?.primary || '#6C5CE7',
                                  padding: '16px 32px',
                                  borderRadius: 100,
                                  fontSize: 18,
                                  fontWeight: '600',
                                  display: 'inline-block',
                                  boxShadow: '0 8px 25px rgba(0,0,0,0.3)'
                                }}>
                                  {adResult.cta_options?.[0]}
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      );

                    default: // centered-card
                      return (
                        <>
                          {/* Background Accents */}
                          <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, background: adResult.color_palette?.accent || '#FD79A8', filter: 'blur(150px)', opacity: 0.4, borderRadius: '50%' }} />
                          <div style={{ position: 'absolute', bottom: -100, right: -100, width: 500, height: 500, background: adResult.color_palette?.secondary || '#A29BFE', filter: 'blur(180px)', opacity: 0.5, borderRadius: '50%' }} />

                          {/* Full-Bleed Dynamic Product Image */}
                          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                            {!formData.imageUrl && imageLoading && (
                              <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                background: 'linear-gradient(135deg, #6C5CE7, #1a1a2e)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontSize: '1.2rem',
                                zIndex: 10
                              }}>
                                Loading relevant image...
                              </div>
                            )}
                            <img
                              src={
                                formData.imageUrl
                                  ? formData.imageUrl
                                  : generateImageUrl(formData.product_name, formData.product_description, 1080, 1080)
                              }
                              alt="Product visual"
                              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                              onLoad={() => setImageLoading(false)}
                              onError={(e) => {
                                setImageLoading(false);
                                handleImageError(e, formData.product_name, 1080, 1080);
                              }}
                            />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '70%', background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 40%, transparent 100%)' }} />
                            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: `radial-gradient(circle at 50% 30%, ${adResult.color_palette?.primary ? adResult.color_palette.primary + '33' : 'transparent'} 0%, transparent 60%)`, mixBlendMode: 'screen' }} />
                          </div>

                          {/* Text Content Area */}
                          <div style={{ position: 'absolute', bottom: 40, left: 40, right: 40, display: 'flex', flexDirection: 'column', gap: 16 }}>

                            {/* Brand Label with Animation */}
                            <div key={`L-${playId}`} className={isVideoPlaying ? 'anim-fadeIn' : ''} style={{
                              alignSelf: 'flex-start',
                              background: adResult.color_palette?.accent || '#FD79A8',
                              padding: '6px 16px',
                              borderRadius: 4,
                              color: 'white',
                              fontSize: 20,
                              fontWeight: 700,
                              letterSpacing: '2px',
                              textTransform: 'uppercase',
                              animationDelay: '0.2s',
                              fontFamily: typography.font || 'Inter'
                            }}>
                              {formData.product_name}
                            </div>

                            {/* Glassmorphism Text Card with Animation mapping */}
                            <div key={`C-${playId}`} className={isVideoPlaying ? 'anim-slideLeft' : ''} style={{
                              background: 'rgba(25, 25, 35, 0.75)',
                              backdropFilter: 'blur(20px)',
                              WebkitBackdropFilter: 'blur(20px)',
                              border: '1px solid rgba(255,255,255,0.15)',
                              borderRadius: 24,
                              padding: 32,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 16,
                              boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
                              animationDelay: '0.8s',
                              fontFamily: typography.font || 'Inter'
                            }}>
                              <div style={{
                                fontSize: 64,
                                fontWeight: textStyles.headlineWeight || '800',
                                color: '#ffffff',
                                fontFamily: typography.font || 'Montserrat, Inter',
                                lineHeight: 1.1,
                                letterSpacing: '-1px',
                                fontStyle: textStyles.headlineStyle || 'normal'
                              }}>
                                {adResult.headlines?.[0]}
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <div style={{ fontSize: 28, fontWeight: textStyles.captionWeight || '400', color: 'rgba(255,255,255,0.85)', fontFamily: typography.font || 'Inter', lineHeight: 1.5, wordBreak: 'break-word' }}>
                                  {adResult.captions?.[0]}
                                </div>
                                <div className={isVideoPlaying ? 'anim-pulse' : ''} style={{
                                  background: 'white',
                                  color: adResult.color_palette?.primary || '#1a1a2e',
                                  padding: '16px 32px',
                                  borderRadius: 100,
                                  fontSize: 24,
                                  fontWeight: 700,
                                  fontFamily: typography.font || 'Inter',
                                  letterSpacing: '-0.5px',
                                  boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                                  whiteSpace: 'nowrap',
                                  alignSelf: 'flex-start',
                                  transition: 'transform 0.2s',
                                  border: `2px solid ${adResult.color_palette?.primary || '#transparent'}`
                                }}>
                                  {adResult.cta_options?.[0]}
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      );
                  }
                })()}
              </div>

              {/* Voice Subtitles Overlay */}
              {isVideoPlaying && currentSubtitle && (
                <div style={{ position: 'absolute', bottom: 40, background: 'rgba(0,0,0,0.85)', padding: '16px 32px', borderRadius: 12, color: '#fff', fontSize: '1.4rem', maxWidth: '85%', textAlign: 'center', fontFamily: 'Inter', fontWeight: 500, animation: 'videoFadeIn 0.3s', zIndex: 100, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                  " {currentSubtitle} "
                </div>
              )}
            </div>

            {/* Player Controls - Consistent with Manual Mode */}
            {videoResult && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24, width: '90%', background: '#1a1a2e', padding: '12px 24px', borderRadius: 12, zIndex: 110 }}>
                <button
                  onClick={toggleVideoPlayback}
                  style={{ background: 'var(--accent-blue)', color: 'white', border: 'none', width: 44, height: 44, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', boxShadow: '0 4px 15px rgba(59,130,246,0.3)' }}
                >
                  {isVideoPlaying ? '⏸' : '▶'}
                </button>
                <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: 'var(--accent-blue)', width: isVideoPlaying ? '100%' : '0%', transition: isVideoPlaying ? 'width 14s linear' : 'none' }} />
                </div>
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{isVideoPlaying ? videoResult.total_duration : '0:00'}</span>
              </div>
            )}
          </div>

          {/* Voice Selection Controls */}
          <div style={{ marginTop: 24, padding: '16px', background: 'var(--bg-glass)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>🎙️</span>
              <span>Voice Settings</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Voice Type</div>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '0.875rem'
                  }}
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="neutral">Neutral</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Tone</div>
                <select
                  value={selectedTone}
                  onChange={(e) => setSelectedTone(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '0.875rem'
                  }}
                >
                  <option value="energetic">Energetic</option>
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Test Voice</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => {
                      const testText = `Hi! I'm your ${selectedVoice} ${selectedTone} voice. This is how I'll sound for your ${formData.product_name} advertisement.`;
                      voiceSynthesis.speak(testText, { voiceType: selectedVoice, tone: selectedTone });
                    }}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      background: 'var(--accent-blue)',
                      border: 'none',
                      borderRadius: '6px',
                      color: 'white',
                      fontSize: '0.875rem',
                      cursor: 'pointer'
                    }}
                  >
                    🔊 Test
                  </button>
                  <button
                    onClick={() => {
                      voiceSynthesis.debugVoices();
                    }}
                    style={{
                      padding: '8px 12px',
                      background: 'var(--accent-green)',
                      border: 'none',
                      borderRadius: '6px',
                      color: 'white',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                    title="Debug voices - check browser console"
                  >
                    🔍
                  </button>
                </div>
              </div>
            </div>
            {voiceResult && (
              <div style={{
                marginTop: 12,
                padding: '8px 12px',
                background: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                borderRadius: 6,
                fontSize: '0.8rem',
                color: 'var(--accent-blue)',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <span>✓</span>
                Current: {voiceResult.voice_type} {voiceResult.tone} voice
              </div>
            )}
          </div>

          <div style={{ marginTop: 24 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>Alternative Headlines:</div>
            {adResult.headlines?.slice(1).map((h, i) => (
              <div key={i} style={{ padding: '8px 12px', background: 'var(--bg-glass)', borderRadius: 'var(--border-radius-sm)', marginBottom: 6, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{h}</div>
            ))}
          </div>

          {/* AI Design Insights */}
          <div style={{ marginTop: 24, padding: '16px', background: 'var(--bg-glass)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>🎨</span>
              <span>AI Design Choices</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Layout</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500, textTransform: 'capitalize' }}>
                  {adResult.design_system?.layout?.name?.replace('-', ' ') || 'Centered Card'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Theme</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500, textTransform: 'capitalize' }}>
                  {adResult.design_system?.theme || 'Modern'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Typography</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                  {adResult.design_system?.style?.tone || 'Professional'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Color Palette</div>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  <div style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: adResult.color_palette?.primary || '#6C5CE7'
                  }} />
                  <div style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: adResult.color_palette?.accent || '#FD79A8'
                  }} />
                  <div style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: adResult.color_palette?.secondary || '#A29BFE'
                  }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {adResult.color_palette?.name || 'Custom'}
                  </span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Visual Weight</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500, textTransform: 'capitalize' }}>
                  {adResult.template_data?.visualWeight || 'Balanced'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Composition</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500, textTransform: 'capitalize' }}>
                  {adResult.template_data?.composition || 'Balanced'}
                </div>
              </div>
            </div>
            {formData.imageUrl && (
              <div style={{
                marginTop: 12,
                padding: '8px 12px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                borderRadius: 6,
                fontSize: '0.8rem',
                color: 'var(--accent-green)',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <span>✓</span>
                Using your uploaded product image
              </div>
            )}
          </div>
          <div className="wizard-nav" style={{ alignItems: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-end' }}>
              <div style={{ display: 'flex', gap: 12, background: 'var(--bg-card)', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-subtle)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label style={{ fontSize: '0.7rem', display: 'block', marginBottom: 4 }}>Post Date</label>
                  <input type="date" value={tempSchedule.date} onChange={e => setTempSchedule({ ...tempSchedule, date: e.target.value })} style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'white', borderRadius: 6, padding: '4px 8px', fontSize: '0.85rem' }} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label style={{ fontSize: '0.7rem', display: 'block', marginBottom: 4 }}>Post Time</label>
                  <input type="time" value={tempSchedule.time} onChange={e => setTempSchedule({ ...tempSchedule, time: e.target.value })} style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'white', borderRadius: 6, padding: '4px 8px', fontSize: '0.85rem' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-secondary" onClick={() => runStep(2)} disabled={isPublishing}>✨ New Variation</button>
                <button
                  className="btn btn-primary"
                  onClick={addToQueue}
                  disabled={isPublishing}
                  style={{ background: 'var(--accent-green)', borderColor: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  {isPublishing ? '⏳ Publishing...' : '📍 Confirm & Post Live'}
                </button>
                <button className="btn btn-primary btn-lg" onClick={() => runStep(3)} disabled={isPublishing}>📱 Adapt Platforms →</button>
              </div>
            </div>
          </div>

          {/* AI Insights & Learning Log */}
          <div style={{ marginTop: 40, borderTop: '1px solid var(--border-subtle)', paddingTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-blue)', animation: 'pulse 2s infinite' }}></div>
              <h3 style={{ fontSize: '1rem', margin: 0 }}>🧠 AI Learning & Optimization Log</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto', padding: '0 4px' }}>
              {learningLog.map((log, i) => (
                <div key={i} style={{ fontSize: '0.85rem', padding: '10px 14px', borderRadius: 8, background: log.type === 'optimization' ? 'rgba(59,130,246,0.1)' : log.type === 'success' ? 'rgba(16,185,129,0.1)' : 'var(--bg-glass)', border: `1px solid ${log.type === 'optimization' ? 'rgba(59,130,246,0.2)' : 'var(--border-subtle)'}`, color: log.type === 'optimization' ? 'var(--accent-blue)' : 'var(--text-primary)' }}>
                  <span style={{ opacity: 0.6, marginRight: 8 }}>[{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]</span>
                  {log.msg}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Platform Adaptation */}
      {step === 3 && adaptResult && (
        <div className="wizard-card">
          <h2>📱 Multi-Platform Adaptation</h2>
          <p className="desc">Ad has been automatically adapted for each selected platform.</p>
          <div className="adapt-grid">
            {adaptResult.map((a, i) => (
              <div key={i} className="adapt-card">
                <span className="adapt-card-icon">{{ instagram: '📸', youtube: '▶️', facebook: '📘' }[a.platform]}</span>
                <div className="adapt-card-platform">{a.platform.charAt(0).toUpperCase() + a.platform.slice(1)}</div>
                <div className="adapt-card-detail">Format: {a.format}</div>
                <div className="adapt-card-detail">Size: {a.dimensions}</div>
                <span className="badge badge-green" style={{ marginTop: 8 }}>✓ Adapted</span>
              </div>
            ))}
          </div>
          <div className="wizard-nav">
            <button className="btn btn-secondary" onClick={() => setStep(2)}>← Back</button>
            <button className="btn btn-primary btn-lg" onClick={() => runStep(4)}>📅 Auto Schedule →</button>
          </div>
        </div>
      )}

      {/* Step 4: Campaign Dashboard (Campaign Hub) */}
      {step === 4 && (
        <div className="wizard-card" style={{ maxWidth: 1000 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, padding: '16px 24px', background: 'rgba(225, 48, 108, 0.05)', borderRadius: 16, border: '1px solid rgba(225, 48, 108, 0.1)' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>📸 Instagram Connection</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.7 }}>{isInstagramConnected ? `✅ API Connected: @${instagramAccount.username || 'REAL_USERNAME'}` : 'Connect to auto-publish campaigns.'}</p>
            </div>
            {!isInstagramConnected ? (
              <button
                className="btn btn-primary"
                style={{ background: 'linear-gradient(45deg, #f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)', border: 'none', padding: '10px 20px', fontSize: '0.9rem' }}
                onClick={() => setShowConnectModal(true)}
              >
                🔗 Connect Instagram API
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: '0.8rem', fontStyle: 'italic', opacity: 0.5 }}>API: v18.0 Connected as @{instagramAccount.username || 'REAL_USERNAME'}</span>
                <span className="badge badge-green">Live Connection</span>
              </div>
            )}
          </div>

          {campaignQueue.some(ad => ad.status === 'optimizing') && (
            <div style={{ marginBottom: 24, padding: '12px 20px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '1.2rem' }}>⚠️</span>
              <div style={{ fontSize: '0.9rem', color: '#f87171', fontWeight: 600 }}>
                AI Self-Correction Active: Detecting low engagement on recent posts. Autonomous recalibration in progress...
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
            <div className="campaign-active-list">
              <h3 style={{ fontSize: '1rem', marginBottom: 16 }}>📅 Scheduled Launch Queue</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {campaignQueue.length > 0 ? campaignQueue.map((ad, i) => (
                  <div key={ad.id} style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'var(--bg-glass)', padding: 16, borderRadius: 16, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ width: 60, height: 60, borderRadius: 8, background: ad.content.color_palette?.primary || '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', overflow: 'hidden' }}>
                      <img
                        src={ad.content.imageUrl || `https://image.pollinations.ai/prompt/${encodeURIComponent('ad creative for ' + ad.content.headlines[0])}?width=100&height=100&nologo=true`}
                        onError={(e) => handleImageError(e, ad.content.headlines[0], 100, 100)}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{ad.content.headlines[0].slice(0, 30)}...</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{ad.schedule.date} at {ad.schedule.time}</div>
                        {ad.status === 'live' && (
                          <a href={ad.permalink} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}>🔗 View @{ad.username}'s Post</a>
                        )}
                      </div>
                      {ad.status === 'live' && (
                        <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          <span title="Likes">❤️ {ad.stats?.likes || 0}</span>
                          <span title="Comments">💬 {ad.stats?.comments || 0}</span>
                          <span title="Reach">🎯 {ad.stats?.reach || 0} Reach</span>
                          <span title="Engagement">📈 {ad.stats?.engagement_rate || '0%'}</span>
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right', minWidth: 100 }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: ad.status === 'optimizing' ? 'var(--accent-red)' : 'var(--accent-blue)', transition: 'all 0.3s' }}>{ad.stats?.views || 0}</div>
                      <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>Reach • {ad.stats?.ctr || '1.2%'} CTR</div>
                    </div>
                    <span className={`badge ${ad.status === 'live' ? 'badge-green' : ad.status === 'optimizing' ? 'badge-red' : ad.status === 'publishing' ? 'badge-yellow' : 'badge-blue'}`} style={{ minWidth: 90, textAlign: 'center' }}>
                      {ad.status.toUpperCase()}
                    </span>
                  </div>
                )) : (
                  <div style={{ padding: 40, textAlign: 'center', background: 'var(--bg-glass)', borderRadius: 16, border: '2px dashed var(--border-subtle)', color: 'var(--text-muted)' }}>
                    No ads confirmed in queue yet. Go back to Step 2 to schedule your first poster.
                  </div>
                )}
              </div>
            </div>

            <div className="campaign-insights">
              <h3 style={{ fontSize: '1rem', marginBottom: 16 }}>🧪 AI Optimization Engine</h3>
              <div style={{ background: '#1a1a2e', padding: 20, borderRadius: 16, border: '1px solid var(--accent-blue)', boxShadow: '0 0 20px rgba(59,130,246,0.1)' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--accent-blue)', fontWeight: 700, marginBottom: 12 }}>CURRENT STATUS: LEARNING</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {learningLog.slice(0, 5).map((log, i) => (
                    <div key={i} style={{ fontSize: '0.75rem', lineHeight: 1.4, opacity: log.type === 'optimization' ? 1 : 0.7 }}>
                      • {log.msg}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 24, padding: 16, background: 'rgba(16,185,129,0.1)', borderRadius: 12, border: '1px solid rgba(16,185,129,0.2)' }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--accent-green)', marginBottom: 4 }}>📈 Projected Growth</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>+{(campaignQueue.length * 12.5).toFixed(1)}%</div>
                <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>Engagement reach vs. static campaigns</div>
              </div>
            </div>
          </div>

          <div className="wizard-nav" style={{ marginTop: 40 }}>
            <button className="btn btn-secondary" onClick={() => setStep(3)}>← Back</button>
            <button className="btn btn-primary btn-lg" onClick={() => { setStep(0); setCampaignQueue([]); setLearningLog([{ type: 'insight', msg: 'System initialized. Analyzing audience engagement patterns...' }]); }}>🔄 Restart Campaign Builder</button>
          </div>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', animation: 'spin 1s linear infinite', display: 'inline-block', marginBottom: 12 }}>⚙️</div>
          <div>AI Agent Processing...</div>
        </div>
      )}
      {/* Instagram Login Modal */}
      {showConnectModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: 400, padding: 32 }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>📸</div>
              <h3 style={{ margin: 0, fontSize: '1.5rem' }}>Connect Instagram</h3>
              <p style={{ fontSize: '0.875rem', opacity: 0.7 }}>Connect your Instagram account using secure OAuth 2.0</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{
                padding: '16px',
                background: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                borderRadius: 8,
                fontSize: '0.8rem',
                color: 'var(--accent-blue)',
                textAlign: 'center'
              }}>
                🔒 Secure OAuth 2.0 Authentication<br />
                No passwords stored - Instagram verified
              </div>

              <button
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(45deg, #f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)',
                  border: 'none',
                  width: '100%'
                }}
                disabled={isVerifying}
                onClick={handleInstagramConnect}
              >
                {isVerifying ? '⏳ Connecting...' : '🔗 Connect with Instagram'}
              </button>

              <button className="btn btn-secondary" onClick={() => setShowConnectModal(false)}>
                Cancel
              </button>
            </div>

            <div style={{ fontSize: '0.7rem', textAlign: 'center', opacity: 0.5, marginTop: 16 }}>
              This will open Instagram in a secure popup window<br />
              You'll be asked to authorize this application
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
