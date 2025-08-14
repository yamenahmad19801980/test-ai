
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        reject(new Error("Failed to read file as base64 string."));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });

  return {
    inlineData: {
      mimeType: file.type,
      data: base64EncodedData,
    },
  };
};

export const generateProfessionalImage = async (
  imageFile: File,
  setLoadingMessage: (message: string) => void,
  customPrompt: string
): Promise<string> => {
  setLoadingMessage('Analyzing your image...');

  // Step 1: Describe the image using Gemini Flash for a new prompt
  const imagePart = await fileToGenerativePart(imageFile);
  const descriptionPrompt = "Describe the person in this photo in detail for a photorealistic image generation prompt. Focus on key features like hair style and color, eye color, facial structure, gender, and approximate age. Describe their clothing. Be concise and descriptive, creating a prompt for an AI image generator.";

  const descriptionResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [imagePart, { text: descriptionPrompt }] },
  });
  
  const description = descriptionResponse.text;
  if (!description) {
      throw new Error("Could not generate a description from the image. The image might not be clear enough or may not contain a person.");
  }
  
  // Step 2: Generate a new image using the description with Imagen
  setLoadingMessage('Creating your professional headshot...');
  
  const userRequest = customPrompt ? `${customPrompt}.` : '';
  const stylePrompt = `Professional business headshot, corporate portrait, studio lighting, sharp focus, plain neutral background, high resolution, photorealistic.`;
  const generationPrompt = `${description}. ${userRequest} ${stylePrompt}`;
  
  const imageResponse = await ai.models.generateImages({
    model: 'imagen-3.0-generate-002',
    prompt: generationPrompt,
    config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
    }
  });

  if (!imageResponse.generatedImages || imageResponse.generatedImages.length === 0 || !imageResponse.generatedImages[0].image.imageBytes) {
    throw new Error("Image generation failed. The AI could not create an image based on the description. Please try a different photo.");
  }

  const newImageBase64 = imageResponse.generatedImages[0].image.imageBytes;
  return `data:image/png;base64,${newImageBase64}`;
};
