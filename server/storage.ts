import { type User, type InsertUser, type File, type InsertFile, type Reminder, type InsertReminder, type Flashcard, type InsertFlashcard, type Quiz, type InsertQuiz, type AudioSummary, type InsertAudioSummary, type Folder, type InsertFolder } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // File methods
  getFile(id: string): Promise<File | undefined>;
  getFilesByUserId(userId: string): Promise<File[]>;
  createFile(userId: string, file: InsertFile): Promise<File>;
  updateFileProgress(id: string, progress: number, currentPage?: number): Promise<File | undefined>;
  markFileCompleted(id: string): Promise<File | undefined>;

  // Reminder methods
  getReminder(id: string): Promise<Reminder | undefined>;
  getRemindersByUserId(userId: string): Promise<Reminder[]>;
  createReminder(userId: string, reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: string, updates: Partial<Reminder>): Promise<Reminder | undefined>;
  deleteReminder(id: string): Promise<boolean>;

  // Flashcard methods
  getFlashcard(id: string): Promise<Flashcard | undefined>;
  getFlashcardsByUserId(userId: string): Promise<Flashcard[]>;
  getFlashcardsByFileId(fileId: string): Promise<Flashcard[]>;
  createFlashcard(userId: string, flashcard: InsertFlashcard): Promise<Flashcard>;
  updateFlashcardMastery(id: string, mastery: number): Promise<Flashcard | undefined>;

  // Quiz methods
  getQuiz(id: string): Promise<Quiz | undefined>;
  getQuizzesByUserId(userId: string): Promise<Quiz[]>;
  getQuizzesByFileId(fileId: string): Promise<Quiz[]>;
  createQuiz(userId: string, quiz: InsertQuiz): Promise<Quiz>;
  updateQuizScore(id: string, score: number): Promise<Quiz | undefined>;

  // Audio Summary methods
  getAudioSummary(id: string): Promise<AudioSummary | undefined>;
  getAudioSummariesByUserId(userId: string): Promise<AudioSummary[]>;
  getAudioSummariesByFolderId(folderId: string): Promise<AudioSummary[]>;
  createAudioSummary(userId: string, audioSummary: InsertAudioSummary): Promise<AudioSummary>;

  // Folder methods
  getFolder(id: string): Promise<Folder | undefined>;
  getFoldersByUserId(userId: string): Promise<Folder[]>;
  createFolder(userId: string, folder: InsertFolder): Promise<Folder>;
  deleteFolder(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private files: Map<string, File>;
  private reminders: Map<string, Reminder>;
  private flashcards: Map<string, Flashcard>;
  private quizzes: Map<string, Quiz>;
  private audioSummaries: Map<string, AudioSummary>;
  private folders: Map<string, Folder>;

  constructor() {
    this.users = new Map();
    this.files = new Map();
    this.reminders = new Map();
    this.flashcards = new Map();
    this.quizzes = new Map();
    this.audioSummaries = new Map();
    this.folders = new Map();

    // Create a default user
    const defaultUser: User = {
      id: "default-user",
      username: "Ahmed Hassan",
      email: "ahmed@example.com",
      password: "password",
      createdAt: new Date(),
    };
    this.users.set(defaultUser.id, defaultUser);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // File methods
  async getFile(id: string): Promise<File | undefined> {
    return this.files.get(id);
  }

  async getFilesByUserId(userId: string): Promise<File[]> {
    return Array.from(this.files.values()).filter(file => file.userId === userId);
  }

  async createFile(userId: string, insertFile: InsertFile): Promise<File> {
    const id = randomUUID();
    const file: File = {
      ...insertFile,
      id,
      userId,
      progress: 0,
      currentPage: 1,
      isCompleted: false,
      uploadedAt: new Date(),
      totalPages: insertFile.totalPages ?? null,
    };
    this.files.set(id, file);
    return file;
  }

  async updateFileProgress(id: string, progress: number, currentPage?: number): Promise<File | undefined> {
    const file = this.files.get(id);
    if (!file) return undefined;

    const updatedFile: File = {
      ...file,
      progress,
      currentPage: currentPage ?? file.currentPage,
      isCompleted: progress >= 100,
    };
    this.files.set(id, updatedFile);
    return updatedFile;
  }

  async markFileCompleted(id: string): Promise<File | undefined> {
    return this.updateFileProgress(id, 100);
  }

  // Reminder methods
  async getReminder(id: string): Promise<Reminder | undefined> {
    return this.reminders.get(id);
  }

  async getRemindersByUserId(userId: string): Promise<Reminder[]> {
    return Array.from(this.reminders.values()).filter(reminder => reminder.userId === userId);
  }

  async createReminder(userId: string, insertReminder: InsertReminder): Promise<Reminder> {
    const id = randomUUID();
    const reminder: Reminder = {
      ...insertReminder,
      id,
      userId,
      isCompleted: false,
      createdAt: new Date(),
      fileId: insertReminder.fileId ?? null,
      description: insertReminder.description ?? null,
      priority: insertReminder.priority ?? null,
    };
    this.reminders.set(id, reminder);
    return reminder;
  }

  async updateReminder(id: string, updates: Partial<Reminder>): Promise<Reminder | undefined> {
    const reminder = this.reminders.get(id);
    if (!reminder) return undefined;

    const updatedReminder: Reminder = { ...reminder, ...updates };
    this.reminders.set(id, updatedReminder);
    return updatedReminder;
  }

  async deleteReminder(id: string): Promise<boolean> {
    return this.reminders.delete(id);
  }

  // Flashcard methods
  async getFlashcard(id: string): Promise<Flashcard | undefined> {
    return this.flashcards.get(id);
  }

  async getFlashcardsByUserId(userId: string): Promise<Flashcard[]> {
    return Array.from(this.flashcards.values()).filter(flashcard => flashcard.userId === userId);
  }

  async getFlashcardsByFileId(fileId: string): Promise<Flashcard[]> {
    return Array.from(this.flashcards.values()).filter(flashcard => flashcard.fileId === fileId);
  }

  async createFlashcard(userId: string, insertFlashcard: InsertFlashcard): Promise<Flashcard> {
    const id = randomUUID();
    const flashcard: Flashcard = {
      ...insertFlashcard,
      id,
      userId,
      mastery: 0,
      createdAt: new Date(),
      fileId: insertFlashcard.fileId ?? null,
      difficulty: insertFlashcard.difficulty ?? null,
    };
    this.flashcards.set(id, flashcard);
    return flashcard;
  }

  async updateFlashcardMastery(id: string, mastery: number): Promise<Flashcard | undefined> {
    const flashcard = this.flashcards.get(id);
    if (!flashcard) return undefined;

    const updatedFlashcard: Flashcard = { ...flashcard, mastery };
    this.flashcards.set(id, updatedFlashcard);
    return updatedFlashcard;
  }

  // Quiz methods
  async getQuiz(id: string): Promise<Quiz | undefined> {
    return this.quizzes.get(id);
  }

  async getQuizzesByUserId(userId: string): Promise<Quiz[]> {
    return Array.from(this.quizzes.values()).filter(quiz => quiz.userId === userId);
  }

  async getQuizzesByFileId(fileId: string): Promise<Quiz[]> {
    return Array.from(this.quizzes.values()).filter(quiz => quiz.fileId === fileId);
  }

  async createQuiz(userId: string, insertQuiz: InsertQuiz): Promise<Quiz> {
    const id = randomUUID();
    const quiz: Quiz = {
      ...insertQuiz,
      id,
      userId,
      score: null,
      isCompleted: false,
      completedAt: null,
      createdAt: new Date(),
      fileId: insertQuiz.fileId ?? null,
    };
    this.quizzes.set(id, quiz);
    return quiz;
  }

  async updateQuizScore(id: string, score: number): Promise<Quiz | undefined> {
    const quiz = this.quizzes.get(id);
    if (!quiz) return undefined;

    const updatedQuiz: Quiz = {
      ...quiz,
      score,
      isCompleted: true,
      completedAt: new Date(),
    };
    this.quizzes.set(id, updatedQuiz);
    return updatedQuiz;
  }

  // Audio Summary methods
  async getAudioSummary(id: string): Promise<AudioSummary | undefined> {
    return this.audioSummaries.get(id);
  }

  async getAudioSummariesByUserId(userId: string): Promise<AudioSummary[]> {
    return Array.from(this.audioSummaries.values()).filter(summary => summary.userId === userId);
  }

  async getAudioSummariesByFolderId(folderId: string): Promise<AudioSummary[]> {
    return Array.from(this.audioSummaries.values()).filter(summary => summary.folderId === folderId);
  }

  async createAudioSummary(userId: string, insertAudioSummary: InsertAudioSummary): Promise<AudioSummary> {
    const id = randomUUID();
    const audioSummary: AudioSummary = {
      ...insertAudioSummary,
      id,
      userId,
      createdAt: new Date(),
      fileId: insertAudioSummary.fileId ?? null,
      folderId: insertAudioSummary.folderId ?? null,
      audioPath: insertAudioSummary.audioPath ?? null,
      duration: insertAudioSummary.duration ?? null,
      transcript: insertAudioSummary.transcript ?? null,
    };
    this.audioSummaries.set(id, audioSummary);
    return audioSummary;
  }

  // Folder methods
  async getFolder(id: string): Promise<Folder | undefined> {
    return this.folders.get(id);
  }

  async getFoldersByUserId(userId: string): Promise<Folder[]> {
    return Array.from(this.folders.values()).filter(folder => folder.userId === userId);
  }

  async createFolder(userId: string, insertFolder: InsertFolder): Promise<Folder> {
    const id = randomUUID();
    const folder: Folder = {
      ...insertFolder,
      id,
      userId,
      createdAt: new Date(),
      description: insertFolder.description ?? null,
    };
    this.folders.set(id, folder);
    return folder;
  }

  async deleteFolder(id: string): Promise<boolean> {
    return this.folders.delete(id);
  }
}

export const storage = new MemStorage();
