import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFileSchema, insertReminderSchema, insertFlashcardSchema, insertQuizSchema, insertAudioSummarySchema, insertFolderSchema } from "@shared/schema";
import { translateText, summarizeText, generateFlashcards, generateQuiz, generateAudioSummary } from "./lib/openai";
import { processPDF, splitPDF, extractTextFromPage } from "./lib/pdf-processor";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  const userId = "default-user"; // Using default user for this demo

  // File routes
  app.get("/api/files", async (req, res) => {
    try {
      const files = await storage.getFilesByUserId(userId);
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });

  app.post("/api/files/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Process PDF to get metadata
      let pdfInfo = null;
      if (path.extname(req.file.originalname).toLowerCase() === '.pdf') {
        try {
          pdfInfo = await processPDF(req.file.path);
        } catch (error) {
          console.warn("PDF processing failed, continuing without metadata:", error);
        }
      }

      const fileData = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        filePath: req.file.path,
        totalPages: pdfInfo?.totalPages || null,
      };

      const validatedData = insertFileSchema.parse(fileData);
      const file = await storage.createFile(userId, validatedData);
      
      res.json(file);
    } catch (error: any) {
      console.error("File upload error:", error);
      res.status(400).json({ message: "Failed to upload file", error: error.message });
    }
  });

  app.patch("/api/files/:id/progress", async (req, res) => {
    try {
      const { id } = req.params;
      const { progress, currentPage } = req.body;
      
      const file = await storage.updateFileProgress(id, progress, currentPage);
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }
      
      res.json(file);
    } catch (error) {
      res.status(400).json({ message: "Failed to update progress" });
    }
  });

  app.post("/api/files/:id/split", async (req, res) => {
    try {
      const { id } = req.params;
      const { splitRanges } = req.body;
      
      const file = await storage.getFile(id);
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }

      const result = await splitPDF(file.filePath, splitRanges);
      
      // Create new file records for each split file
      const newFiles = [];
      for (const splitFile of result.files) {
        const fileData = {
          filename: splitFile.filename,
          originalName: splitFile.filename,
          fileType: 'application/pdf',
          fileSize: fs.statSync(splitFile.path).size,
          filePath: splitFile.path,
          totalPages: splitFile.endPage - splitFile.startPage + 1,
        };
        
        const validatedData = insertFileSchema.parse(fileData);
        const newFile = await storage.createFile(userId, validatedData);
        newFiles.push(newFile);
      }
      
      res.json({ originalFile: file, splitFiles: newFiles });
    } catch (error: any) {
      console.error("PDF split error:", error);
      res.status(400).json({ message: "Failed to split PDF", error: error.message });
    }
  });

  // Reminder routes
  app.get("/api/reminders", async (req, res) => {
    try {
      const reminders = await storage.getRemindersByUserId(userId);
      res.json(reminders);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  app.post("/api/reminders", async (req, res) => {
    try {
      const validatedData = insertReminderSchema.parse(req.body);
      const reminder = await storage.createReminder(userId, validatedData);
      res.json(reminder);
    } catch (error: any) {
      res.status(400).json({ message: "Failed to create reminder", error: error.message });
    }
  });

  app.patch("/api/reminders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const reminder = await storage.updateReminder(id, req.body);
      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error: any) {
      res.status(400).json({ message: "Failed to update reminder" });
    }
  });

  app.delete("/api/reminders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteReminder(id);
      if (!deleted) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "Failed to delete reminder" });
    }
  });

  // Flashcard routes
  app.get("/api/flashcards", async (req, res) => {
    try {
      const { fileId } = req.query;
      let flashcards;
      
      if (fileId) {
        flashcards = await storage.getFlashcardsByFileId(fileId as string);
      } else {
        flashcards = await storage.getFlashcardsByUserId(userId);
      }
      
      res.json(flashcards);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to fetch flashcards" });
    }
  });

  app.post("/api/flashcards", async (req, res) => {
    try {
      const validatedData = insertFlashcardSchema.parse(req.body);
      const flashcard = await storage.createFlashcard(userId, validatedData);
      res.json(flashcard);
    } catch (error: any) {
      res.status(400).json({ message: "Failed to create flashcard", error: error.message });
    }
  });

  app.patch("/api/flashcards/:id/mastery", async (req, res) => {
    try {
      const { id } = req.params;
      const { mastery } = req.body;
      
      const flashcard = await storage.updateFlashcardMastery(id, mastery);
      if (!flashcard) {
        return res.status(404).json({ message: "Flashcard not found" });
      }
      
      res.json(flashcard);
    } catch (error: any) {
      res.status(400).json({ message: "Failed to update mastery" });
    }
  });

  // Quiz routes
  app.get("/api/quizzes", async (req, res) => {
    try {
      const { fileId } = req.query;
      let quizzes;
      
      if (fileId) {
        quizzes = await storage.getQuizzesByFileId(fileId as string);
      } else {
        quizzes = await storage.getQuizzesByUserId(userId);
      }
      
      res.json(quizzes);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to fetch quizzes" });
    }
  });

  app.post("/api/quizzes", async (req, res) => {
    try {
      const validatedData = insertQuizSchema.parse(req.body);
      const quiz = await storage.createQuiz(userId, validatedData);
      res.json(quiz);
    } catch (error: any) {
      res.status(400).json({ message: "Failed to create quiz", error: error.message });
    }
  });

  app.patch("/api/quizzes/:id/score", async (req, res) => {
    try {
      const { id } = req.params;
      const { score } = req.body;
      
      const quiz = await storage.updateQuizScore(id, score);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }
      
      res.json(quiz);
    } catch (error: any) {
      res.status(400).json({ message: "Failed to update score" });
    }
  });

  // Audio Summary routes
  app.get("/api/audio-summaries", async (req, res) => {
    try {
      const { folderId } = req.query;
      let summaries;
      
      if (folderId) {
        summaries = await storage.getAudioSummariesByFolderId(folderId as string);
      } else {
        summaries = await storage.getAudioSummariesByUserId(userId);
      }
      
      res.json(summaries);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to fetch audio summaries" });
    }
  });

  app.post("/api/audio-summaries", async (req, res) => {
    try {
      const validatedData = insertAudioSummarySchema.parse(req.body);
      const summary = await storage.createAudioSummary(userId, validatedData);
      res.json(summary);
    } catch (error: any) {
      res.status(400).json({ message: "Failed to create audio summary", error: error.message });
    }
  });

  // Folder routes
  app.get("/api/folders", async (req, res) => {
    try {
      const folders = await storage.getFoldersByUserId(userId);
      res.json(folders);
    } catch (error: any) {
      res.status(500).json({ message: "Failed to fetch folders" });
    }
  });

  app.post("/api/folders", async (req, res) => {
    try {
      const validatedData = insertFolderSchema.parse(req.body);
      const folder = await storage.createFolder(userId, validatedData);
      res.json(folder);
    } catch (error: any) {
      res.status(400).json({ message: "Failed to create folder", error: error.message });
    }
  });

  app.delete("/api/folders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteFolder(id);
      if (!deleted) {
        return res.status(404).json({ message: "Folder not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "Failed to delete folder" });
    }
  });

  // AI Assistant routes
  app.post("/api/ai/translate", async (req, res) => {
    try {
      const { text, targetLanguage = "Arabic" } = req.body;
      
      if (!text) {
        return res.status(400).json({ message: "Text is required" });
      }

      const result = await translateText({ text, targetLanguage });
      res.json(result);
    } catch (error: any) {
      console.error("Translation error:", error);
      res.status(500).json({ message: "Translation failed", error: error.message });
    }
  });

  app.post("/api/ai/summarize", async (req, res) => {
    try {
      const { text, maxLength } = req.body;
      
      if (!text) {
        return res.status(400).json({ message: "Text is required" });
      }

      const result = await summarizeText({ text, maxLength });
      res.json(result);
    } catch (error: any) {
      console.error("Summarization error:", error);
      res.status(500).json({ message: "Summarization failed", error: error.message });
    }
  });

  app.post("/api/ai/generate-flashcards", async (req, res) => {
    try {
      const { fileId, content, difficulty = "medium", count = 5 } = req.body;
      
      let textContent = content;
      
      // If fileId is provided, extract content from file
      if (fileId && !content) {
        const file = await storage.getFile(fileId);
        if (file) {
          try {
            const pdfInfo = await processPDF(file.filePath);
            textContent = pdfInfo.textContent;
          } catch (error) {
            console.warn("Failed to extract text from file:", error);
            textContent = `Content from ${file.originalName}`;
          }
        }
      }

      if (!textContent) {
        return res.status(400).json({ message: "Content is required" });
      }

      const result = await generateFlashcards({ content: textContent, difficulty, count });

      // Create flashcard records in storage
      const flashcards = [];
      for (const card of result.flashcards) {
        const flashcard = await storage.createFlashcard(userId, {
          fileId,
          setName: `Generated Set - ${new Date().toLocaleString()}`,
          question: card.question,
          answer: card.answer,
          difficulty: card.difficulty,
        });
        flashcards.push(flashcard);
      }

      res.json(flashcards);
    } catch (error: any) {
      console.error("Flashcard generation error:", error);
      res.status(500).json({ message: "Flashcard generation failed", error: error.message });
    }
  });

  app.post("/api/ai/generate-quiz", async (req, res) => {
    try {
      const { fileId, content, difficulty = "medium", questionCount = 5 } = req.body;
      
      let textContent = content;
      
      // If fileId is provided, extract content from file
      if (fileId && !content) {
        const file = await storage.getFile(fileId);
        if (file) {
          try {
            const pdfInfo = await processPDF(file.filePath);
            textContent = pdfInfo.textContent;
          } catch (error) {
            console.warn("Failed to extract text from file:", error);
            textContent = `Content from ${file.originalName}`;
          }
        }
      }

      if (!textContent) {
        return res.status(400).json({ message: "Content is required" });
      }

      const result = await generateQuiz({ content: textContent, difficulty, questionCount });

      const quiz = await storage.createQuiz(userId, {
        fileId,
        title: `Generated Quiz - ${difficulty} - ${new Date().toLocaleString()}`,
        difficulty,
        questions: result.questions,
        totalQuestions: result.questions.length,
      });

      res.json(quiz);
    } catch (error: any) {
      console.error("Quiz generation error:", error);
      res.status(500).json({ message: "Quiz generation failed", error: error.message });
    }
  });

  app.post("/api/ai/generate-audio-summary", async (req, res) => {
    try {
      const { fileId, folderId } = req.body;
      
      if (!fileId) {
        return res.status(400).json({ message: "File ID is required" });
      }

      const file = await storage.getFile(fileId);
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }

      let textContent;
      try {
        const pdfInfo = await processPDF(file.filePath);
        textContent = pdfInfo.textContent;
      } catch (error) {
        console.warn("Failed to extract text from file:", error);
        textContent = `Content from ${file.originalName}`;
      }

      const result = await generateAudioSummary(textContent);

      // In a real implementation, you would use text-to-speech to generate actual audio
      const mockAudioPath = path.join(uploadDir, `audio_${Date.now()}.mp3`);
      
      const audioSummary = await storage.createAudioSummary(userId, {
        fileId,
        folderId,
        title: result.title,
        audioPath: mockAudioPath,
        duration: Math.floor(Math.random() * 600) + 300, // 5-15 minutes
        transcript: result.transcript,
      });

      res.json(audioSummary);
    } catch (error: any) {
      console.error("Audio summary generation error:", error);
      res.status(500).json({ message: "Audio summary generation failed", error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
