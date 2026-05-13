import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GenerationParams {
  productImage: string; // base64
  productName: string;
  logo?: string; // base64
  promoMessage?: string;
  ambiance: string;
  format: "1:1" | "9:16" | "16:9";
}

export async function generateProductImage(params: GenerationParams) {
  const { productImage, productName, logo, ambiance, format } = params;

  const prompt = `Générer une image publicitaire professionnelle pour le produit "${productName}". 
  L'ambiance doit être : ${ambiance}.
  Le produit est fourni dans l'image jointe. 
  ${logo ? "Intégrer discrètement le logo fourni dans l'image." : ""}
  L'image doit être au format ${format}.
  Assurez-vous que le produit est mis en valeur de manière élégante et réaliste dans son environnement.`;

  const contents = {
    parts: [
      {
        inlineData: {
          data: productImage.split(',')[1],
          mimeType: "image/png",
        },
      },
      ...(logo ? [{
        inlineData: {
          data: logo.split(',')[1],
          mimeType: "image/png",
        },
      }] : []),
      { text: prompt },
    ],
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents,
    config: {
      imageConfig: {
        aspectRatio: format,
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Aucune image n'a été générée.");
}
