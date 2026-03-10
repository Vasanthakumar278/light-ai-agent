const path = require('path');
const fs = require('fs');

/**
 * Simulates AI Poster Generation
 * In a real app, this would call an external API (like OpenAI or Midjourney).
 * For this demo, we'll just copy the uploaded image to the generated folder.
 */
const generatePoster = async (uploadedFilePath, generatedFileName) => {
  return new Promise((resolve, reject) => {
    try {
      const generatedFilePath = path.join(__dirname, 'generated', generatedFileName);
      
      // Simulate processing time
      setTimeout(() => {
        // Just copy the file for demo purposes
        fs.copyFileSync(uploadedFilePath, generatedFilePath);
        console.log(`[AI Poster] Generated poster: ${generatedFileName}`);
        resolve({
          success: true,
          path: `/poster-scheduler/generated/${generatedFileName}`,
          message: 'Poster generated successfully'
        });
      }, 2000); // 2 second mock delay
    } catch (error) {
      console.error('[AI Poster Error]', error);
      reject(error);
    }
  });
};

module.exports = {
  generatePoster
};
