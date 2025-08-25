import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

interface TranslationRequest {
  text: string;
  targetLanguage: string;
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

interface FlashcardRequest {
  content: string;
  difficulty: "easy" | "medium" | "hard";
  count?: number;
}

interface FlashcardResponse {
  flashcards: Array<{
    question: string;
    answer: string;
    difficulty: string;
  }>;
}

interface QuizRequest {
  content: string;
  difficulty: "easy" | "medium" | "hard";
  questionCount: number;
}

interface QuizResponse {
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }>;
}

export async function translateText(request: TranslationRequest): Promise<TranslationResponse> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a professional translator. Translate the given text to ${request.targetLanguage} while maintaining the original meaning and context. Respond with JSON in this format: { "translatedText": "translated text here" }`,
        },
        {
          role: "user",
          content: request.text,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');

    return {
      originalText: request.text,
      translatedText: result.translatedText,
      targetLanguage: request.targetLanguage,
    };
  } catch (error) {
    console.error("Translation failed:", error);
    throw new Error("Failed to translate text: " + (error as Error).message);
  }
}

export async function summarizeText(request: SummarizationRequest): Promise<SummarizationResponse> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert at summarizing academic content. Create a concise summary of the given text and extract 3-5 key points. Respond with JSON in this format: { "summary": "summary text here", "keyPoints": ["point 1", "point 2", "point 3"] }`,
        },
        {
          role: "user",
          content: request.text,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');

    return {
      originalText: request.text,
      summary: result.summary,
      keyPoints: result.keyPoints || [],
    };
  } catch (error) {
    console.error("Summarization failed:", error);
    throw new Error("Failed to summarize text: " + (error as Error).message);
  }
}

export async function generateFlashcards(request: FlashcardRequest): Promise<FlashcardResponse> {
  try {
    const count = request.count || 5;
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an educational content creator. Generate ${count} flashcards based on the given content. Each flashcard should have a clear question and concise answer appropriate for ${request.difficulty} difficulty level. Respond with JSON in this format: { "flashcards": [{"question": "question text", "answer": "answer text", "difficulty": "${request.difficulty}"}] }`,
        },
        {
          role: "user",
          content: request.content,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');

    return {
      flashcards: result.flashcards || [],
    };
  } catch (error) {
    console.error("Flashcard generation failed:", error);
    throw new Error("Failed to generate flashcards: " + (error as Error).message);
  }
}

export async function generateQuiz(request: QuizRequest): Promise<QuizResponse> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a quiz creator. Generate ${request.questionCount} multiple choice questions based on the given content. Each question should have 4 options with only one correct answer, appropriate for ${request.difficulty} difficulty level. Include explanations for correct answers. Respond with JSON in this format: { "questions": [{"question": "question text", "options": ["option1", "option2", "option3", "option4"], "correctAnswer": 0, "explanation": "explanation text"}] }`,
        },
        {
          role: "user",
          content: request.content,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');

    return {
      questions: result.questions || [],
    };
  } catch (error) {
    console.error("Quiz generation failed:", error);
    throw new Error("Failed to generate quiz: " + (error as Error).message);
  }
}

export async function generateAudioSummary(content: string): Promise<{ transcript: string; title: string }> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are creating an audio summary script. Generate a natural, conversational script suitable for text-to-speech that summarizes the given content. Also provide a concise title. Respond with JSON in this format: { "transcript": "script text here", "title": "summary title here" }`,
        },
        {
          role: "user",
          content: content,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');

    return {
      transcript: result.transcript,
      title: result.title,
    };
  } catch (error) {
    console.error("Audio summary generation failed:", error);
    throw new Error("Failed to generate audio summary: " + (error as Error).message);
  }
}
