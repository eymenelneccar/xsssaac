import { apiRequest } from "./queryClient";

interface TranslationRequest {
  text: string;
  targetLanguage?: string;
}

interface TranslationResponse {
  originalText: string;
  translatedText: string;
  targetLanguage: string;
}

interface SummarizationRequest {
  text: string;
  maxLength?: number;
}

interface SummarizationResponse {
  originalText: string;
  summary: string;
  keyPoints: string[];
}

interface FlashcardGenerationRequest {
  fileId?: string;
  content?: string;
  difficulty?: "easy" | "medium" | "hard";
  count?: number;
}

interface FlashcardGenerationResponse {
  flashcards: Array<{
    question: string;
    answer: string;
    difficulty: string;
  }>;
}

interface QuizGenerationRequest {
  fileId?: string;
  content?: string;
  difficulty?: "easy" | "medium" | "hard";
  questionCount?: number;
}

interface QuizGenerationResponse {
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }>;
}

interface AudioSummaryRequest {
  fileId: string;
  folderId?: string;
}

interface AudioSummaryResponse {
  id: string;
  title: string;
  audioPath: string;
  duration: number;
  transcript: string;
}

/**
 * Translates text to the specified target language using AI
 */
export async function translateText(request: TranslationRequest): Promise<TranslationResponse> {
  try {
    const response = await apiRequest("POST", "/api/ai/translate", {
      text: request.text,
      targetLanguage: request.targetLanguage || "Arabic"
    });
    
    return await response.json();
  } catch (error) {
    console.error("Translation request failed:", error);
    throw new Error("Failed to translate text. Please check your connection and try again.");
  }
}

/**
 * Summarizes text using AI
 */
export async function summarizeText(request: SummarizationRequest): Promise<SummarizationResponse> {
  try {
    const response = await apiRequest("POST", "/api/ai/summarize", {
      text: request.text,
      maxLength: request.maxLength
    });
    
    return await response.json();
  } catch (error) {
    console.error("Summarization request failed:", error);
    throw new Error("Failed to summarize text. Please check your connection and try again.");
  }
}

/**
 * Generates flashcards from content using AI
 */
export async function generateFlashcards(request: FlashcardGenerationRequest): Promise<FlashcardGenerationResponse> {
  try {
    const response = await apiRequest("POST", "/api/ai/generate-flashcards", {
      fileId: request.fileId,
      content: request.content,
      difficulty: request.difficulty || "medium",
      count: request.count || 5
    });
    
    return await response.json();
  } catch (error) {
    console.error("Flashcard generation failed:", error);
    throw new Error("Failed to generate flashcards. Please check your connection and try again.");
  }
}

/**
 * Generates a quiz from content using AI
 */
export async function generateQuiz(request: QuizGenerationRequest): Promise<QuizGenerationResponse> {
  try {
    const response = await apiRequest("POST", "/api/ai/generate-quiz", {
      fileId: request.fileId,
      content: request.content,
      difficulty: request.difficulty || "medium",
      questionCount: request.questionCount || 5
    });
    
    return await response.json();
  } catch (error) {
    console.error("Quiz generation failed:", error);
    throw new Error("Failed to generate quiz. Please check your connection and try again.");
  }
}

/**
 * Generates an audio summary from a file using AI
 */
export async function generateAudioSummary(request: AudioSummaryRequest): Promise<AudioSummaryResponse> {
  try {
    const response = await apiRequest("POST", "/api/ai/generate-audio-summary", {
      fileId: request.fileId,
      folderId: request.folderId
    });
    
    return await response.json();
  } catch (error) {
    console.error("Audio summary generation failed:", error);
    throw new Error("Failed to generate audio summary. Please check your connection and try again.");
  }
}

/**
 * Helper function to check if OpenAI API is available
 */
export async function checkAIAvailability(): Promise<boolean> {
  try {
    // Test with a simple translation request
    await translateText({ text: "Hello", targetLanguage: "Spanish" });
    return true;
  } catch (error) {
    console.warn("AI services are not available:", error);
    return false;
  }
}

/**
 * Get supported languages for translation
 */
export function getSupportedLanguages(): Array<{ code: string; name: string }> {
  return [
    { code: "ar", name: "Arabic" },
    { code: "es", name: "Spanish" },
    { code: "fr", name: "French" },
    { code: "de", name: "German" },
    { code: "it", name: "Italian" },
    { code: "pt", name: "Portuguese" },
    { code: "ru", name: "Russian" },
    { code: "ja", name: "Japanese" },
    { code: "ko", name: "Korean" },
    { code: "zh", name: "Chinese (Simplified)" },
    { code: "hi", name: "Hindi" },
    { code: "tr", name: "Turkish" },
    { code: "pl", name: "Polish" },
    { code: "nl", name: "Dutch" },
    { code: "sv", name: "Swedish" }
  ];
}

/**
 * Format AI error messages for user display
 */
export function formatAIError(error: Error): string {
  const message = error.message.toLowerCase();
  
  if (message.includes("api key") || message.includes("unauthorized")) {
    return "AI services are not properly configured. Please contact your administrator.";
  }
  
  if (message.includes("rate limit") || message.includes("quota")) {
    return "AI service usage limit reached. Please try again later.";
  }
  
  if (message.includes("network") || message.includes("connection")) {
    return "Network error. Please check your internet connection and try again.";
  }
  
  if (message.includes("timeout")) {
    return "Request timed out. The content might be too long. Please try with shorter text.";
  }
  
  return "An unexpected error occurred with AI services. Please try again.";
}

/**
 * Validate text input for AI processing
 */
export function validateTextInput(text: string): { isValid: boolean; error?: string } {
  if (!text || text.trim().length === 0) {
    return { isValid: false, error: "Text cannot be empty" };
  }
  
  if (text.length > 10000) {
    return { isValid: false, error: "Text is too long. Maximum 10,000 characters allowed." };
  }
  
  if (text.length < 10) {
    return { isValid: false, error: "Text is too short. Minimum 10 characters required." };
  }
  
  return { isValid: true };
}

/**
 * Estimate processing time for AI operations
 */
export function estimateProcessingTime(textLength: number, operation: "translate" | "summarize" | "flashcards" | "quiz"): number {
  const baseTime = {
    translate: 2,
    summarize: 3,
    flashcards: 5,
    quiz: 8
  };
  
  const lengthFactor = Math.ceil(textLength / 1000);
  return baseTime[operation] + lengthFactor;
}
