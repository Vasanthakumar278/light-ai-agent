// AI Ad Generator Service - Enhanced with Dynamic Design
const adGenerator = {
  generate(productInfo) {
    const { product_name, product_description, target_goal, imageUrl } = productInfo;

    // Dynamic Headline Generation
    const headlineStyles = [
      { type: 'bold', tone: 'professional' },
      { type: 'playful', tone: 'casual' },
      { type: 'elegant', tone: 'sophisticated' },
      { type: 'tech', tone: 'modern' },
      { type: 'minimal', tone: 'clean' }
    ];

    const selectedHeadlineStyle = headlineStyles[Math.floor(Math.random() * headlineStyles.length)];
    
    const headlines = {
      professional: [
        `Elevate Your Experience with ${product_name}`,
        `${product_name}: The Standard of Excellence`,
        `Discover Premium Quality with ${product_name}`
      ],
      casual: [
        `Ready to Love ${product_name}? We Thought So!`,
        `${product_name} – Your New Favorite Thing`,
        `Hey! ${product_name} is Calling Your Name`
      ],
      sophisticated: [
        `The Art of ${product_name}`,
        `${product_name}: Refined to Perfection`,
        `Experience Distinction with ${product_name}`
      ],
      modern: [
        `${product_name}: Future-Ready Design`,
        `Next-Generation ${product_name}`,
        `Innovate with ${product_name}`
      ],
      clean: [
        `Simply ${product_name}`,
        `${product_name}. Pure Quality.`,
        `Essential ${product_name}`
      ]
    };

    // Dynamic Caption Generation
    const captions = {
      professional: [
        `Engineered for excellence. ${product_description?.slice(0, 60).trim() || 'Experience unmatched quality and precision.'}`,
        `Where innovation meets reliability. Join thousands of satisfied customers.`
      ],
      casual: [
        `Seriously, ${product_name} will change your daily routine! ${product_description?.slice(0, 60).trim() || 'You won\'t know how you lived without it.'}`,
        `Don't just take our word – try ${product_name} and see what everyone's talking about!`
      ],
      sophisticated: [
        `Crafted with meticulous attention to detail. ${product_description?.slice(0, 60).trim() || 'An embodiment of elegance and functionality.'}`,
        `Indulge in the exceptional. ${product_name} represents the pinnacle of design.`
      ],
      modern: [
        `Cutting-edge technology meets intuitive design. ${product_description?.slice(0, 60).trim() || 'Step into the future of innovation.'}`,
        `Revolutionize your experience with ${product_name}. Built for tomorrow.`
      ],
      clean: [
        `Pure simplicity. Powerful results. ${product_description?.slice(0, 60).trim() || 'Everything you need, nothing you don\'t.'}`,
        `Clean design. Clear purpose. ${product_name} delivers.`
      ]
    };

    // Dynamic CTA Generation
    const ctas = {
      professional: ['Discover More', 'Request Consultation', 'View Portfolio'],
      casual: ['Shop Now →', 'Get Yours Today', 'Check It Out'],
      sophisticated: ['Explore Collection', 'Experience Luxury', 'Discover Excellence'],
      modern: ['Start Free Trial', 'See Demo', 'Join Innovation'],
      clean: ['Learn More', 'Get Started', 'View Details']
    };

    // Enhanced Color Palettes with Themes
    const colorPalettes = [
      { primary: '#6C5CE7', secondary: '#A29BFE', accent: '#FD79A8', name: 'Cosmic Purple', theme: 'mystical' },
      { primary: '#00B894', secondary: '#55EFC4', accent: '#FDCB6E', name: 'Fresh Mint', theme: 'natural' },
      { primary: '#E17055', secondary: '#FAB1A0', accent: '#74B9FF', name: 'Sunset Coral', theme: 'warm' },
      { primary: '#0984E3', secondary: '#74B9FF', accent: '#FFEAA7', name: 'Ocean Blue', theme: 'corporate' },
      { primary: '#2D3436', secondary: '#636E72', accent: '#00CEC9', name: 'Dark Elegance', theme: 'luxury' },
      { primary: '#FF6B6B', secondary: '#4ECDC4', accent: '#45B7D1', name: 'Vibrant Sunset', theme: 'energetic' },
      { primary: '#95E1D3', secondary: '#F38181', accent: '#AA96DA', name: 'Soft Pastel', theme: 'gentle' },
      { primary: '#F7DC6F', secondary: '#76D7C4', accent: '#85C1E2', name: 'Golden Hour', theme: 'optimistic' }
    ];

    // Dynamic Layout Options
    const layouts = [
      {
        name: 'centered-card',
        textPosition: 'center',
        imageStyle: 'full-bleed',
        cardStyle: 'glassmorphism',
        fontWeight: 'bold'
      },
      {
        name: 'left-aligned',
        textPosition: 'left',
        imageStyle: 'right-split',
        cardStyle: 'minimal-card',
        fontWeight: 'medium'
      },
      {
        name: 'right-aligned',
        textPosition: 'right',
        imageStyle: 'left-split',
        cardStyle: 'floating-card',
        fontWeight: 'light'
      },
      {
        name: 'bottom-overlay',
        textPosition: 'bottom',
        imageStyle: 'full-bleed',
        cardStyle: 'gradient-overlay',
        fontWeight: 'bold'
      },
      {
        name: 'top-banner',
        textPosition: 'top',
        imageStyle: 'lower-bleed',
        cardStyle: 'transparent-card',
        fontWeight: 'medium'
      }
    ];

    // Typography Options
    const typography = {
      professional: { font: 'Playfair Display, serif', size: 'large', spacing: 'tight' },
      casual: { font: 'Comic Neue, cursive', size: 'xlarge', spacing: 'normal' },
      sophisticated: { font: 'Cormorant Garamond, serif', size: 'large', spacing: 'elegant' },
      modern: { font: 'Inter, sans-serif', size: 'medium', spacing: 'compact' },
      clean: { font: 'Montserrat, sans-serif', size: 'medium', spacing: 'relaxed' }
    };

    const selectedPalette = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];
    const selectedLayout = layouts[Math.floor(Math.random() * layouts.length)];
    const selectedTypography = typography[selectedHeadlineStyle.tone];

    // Generate content based on selected style
    const selectedHeadlines = headlines[selectedHeadlineStyle.tone];
    const selectedCaptions = captions[selectedHeadlineStyle.tone];
    const selectedCtas = ctas[selectedHeadlineStyle.tone];

    return {
      headlines: selectedHeadlines.sort(() => Math.random() - 0.5).slice(0, 3),
      captions: selectedCaptions.sort(() => Math.random() - 0.5).slice(0, 2),
      cta_options: selectedCtas.sort(() => Math.random() - 0.5).slice(0, 3),
      color_palette: selectedPalette,
      
      // Enhanced Design System
      design_system: {
        layout: selectedLayout,
        typography: selectedTypography,
        style: selectedHeadlineStyle,
        theme: selectedPalette.theme,
        
        // Visual Elements
        elements: {
          hasGradient: Math.random() > 0.5,
          hasPattern: Math.random() > 0.7,
          hasShapes: Math.random() > 0.6,
          animationStyle: ['fade', 'slide', 'zoom', 'rotate'][Math.floor(Math.random() * 4)]
        },
        
        // Text Styling
        textStyles: {
          headlineWeight: ['300', '400', '600', '700', '900'][Math.floor(Math.random() * 5)],
          headlineStyle: ['normal', 'italic'][Math.floor(Math.random() * 2)],
          captionWeight: ['300', '400', '500'][Math.floor(Math.random() * 3)],
          textTransform: ['none', 'uppercase', 'capitalize'][Math.floor(Math.random() * 3)]
        }
      },
      
      layout_suggestion: selectedLayout.name,
      userImageUrl: imageUrl,
      
      template_data: {
        headline: selectedHeadlines[0],
        caption: selectedCaptions[0],
        cta: selectedCtas[0],
        colors: selectedPalette,
        layout: selectedLayout.name,
        font: selectedTypography.font,
        imageUrl: imageUrl,
        
        // Additional design properties
        designVariant: `${selectedPalette.theme}-${selectedLayout.name}-${selectedHeadlineStyle.tone}`,
        visualWeight: Math.random() > 0.5 ? 'text-heavy' : 'image-heavy',
        composition: ['balanced', 'asymmetric', 'rule-of-thirds'][Math.floor(Math.random() * 3)]
      }
    };
  }
};

module.exports = adGenerator;
