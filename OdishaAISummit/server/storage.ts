import { 
  type Speaker, type InsertSpeaker, 
  type Registration, type InsertRegistration, 
  type ScheduleItem, type InsertScheduleItem, 
  type Newsletter, type InsertNewsletter,
  type ChatbotKnowledge, type InsertChatbotKnowledge,
  type ChatbotConversation, type InsertChatbotConversation,
  speakers, registrations, scheduleItems, newsletters, chatbotKnowledge, chatbotConversations 
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Speakers
  getSpeakers(): Promise<Speaker[]>;
  getSpeaker(id: string): Promise<Speaker | undefined>;
  createSpeaker(speaker: InsertSpeaker): Promise<Speaker>;
  deleteSpeaker(id: string): Promise<void>;
  
  // Registrations
  getRegistrations(): Promise<Registration[]>;
  getRegistration(id: string): Promise<Registration | undefined>;
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  
  // Schedule
  getScheduleItems(): Promise<ScheduleItem[]>;
  getScheduleItem(id: string): Promise<ScheduleItem | undefined>;
  createScheduleItem(item: InsertScheduleItem): Promise<ScheduleItem>;
  
  // Newsletter
  getNewsletterSubscriptions(): Promise<Newsletter[]>;
  subscribeNewsletter(email: InsertNewsletter): Promise<Newsletter>;
  unsubscribeNewsletter(email: string): Promise<void>;
  
  // Chatbot Knowledge & Conversations
  getChatbotKnowledge(): Promise<ChatbotKnowledge[]>;
  upsertChatbotKnowledge(knowledge: InsertChatbotKnowledge): Promise<ChatbotKnowledge>;
  createChatbotConversation(conversation: InsertChatbotConversation): Promise<ChatbotConversation>;
  getChatbotConversations(sessionId?: string): Promise<ChatbotConversation[]>;
}

export class MemStorage implements IStorage {
  private speakers: Map<string, Speaker> = new Map();
  private registrations: Map<string, Registration> = new Map();
  private scheduleItems: Map<string, ScheduleItem> = new Map();
  private newsletters: Map<string, Newsletter> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Initialize with actual speaker data
    const sampleSpeakers: InsertSpeaker[] = [
      {
        name: "Dr. Raj Patel",
        title: "Director of AI Research",
        company: "IIT Delhi",
        bio: "Leading researcher in machine learning and neural networks with over 15 years of experience in developing AI solutions for healthcare and agriculture.",
        imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
        expertise: ["Machine Learning", "Neural Networks", "Healthcare AI"],
        socialLinks: { linkedin: "https://linkedin.com/in/rajpatel", twitter: "@rajpatel_ai" }
      },
      {
        name: "Priya Sharma",
        title: "Chief ML Engineer",
        company: "Microsoft",
        bio: "Expert in deploying large-scale ML systems with a focus on natural language processing and computer vision applications.",
        imageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
        expertise: ["NLP", "Computer Vision", "MLOps"],
        socialLinks: { linkedin: "https://linkedin.com/in/priyasharma", github: "priya-sharma" }
      },
      {
        name: "Arun Krishnan",
        title: "AI Entrepreneur",
        company: "Neural Tech",
        bio: "Serial entrepreneur building the next generation of AI-powered startups focused on solving real-world problems in India.",
        imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
        expertise: ["Entrepreneurship", "AI Strategy", "Deep Tech"],
        socialLinks: { linkedin: "https://linkedin.com/in/arunkrishnan", twitter: "@arun_neural" }
      },
      {
        name: "Dr. Meera Singh",
        title: "Data Science Lead",
        company: "Google",
        bio: "Leading Google's AI initiatives in India with focus on responsible AI development and bias detection in machine learning models.",
        imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
        expertise: ["Responsible AI", "Data Science", "Ethics"],
        socialLinks: { linkedin: "https://linkedin.com/in/meerasingh", scholar: "meera-singh" }
      }
    ];

    const sampleSchedule: InsertScheduleItem[] = [
      // Day 1 Schedule
      {
        title: "Registration & Welcome",
        description: "Traditional Odisha welcome ceremony with cultural performances",
        startTime: "9:00 AM",
        endTime: "10:00 AM",
        day: "Day 1",
        track: "Main",
        speakers: []
      },
      {
        title: "Keynote: Future of AI in India",
        description: "Opening keynote by leading AI researcher",
        startTime: "10:00 AM",
        endTime: "11:30 AM",
        day: "Day 1",
        track: "Main",
        speakers: ["Dr. Raj Patel"]
      },
      {
        title: "AI in Healthcare Panel",
        description: "Transforming healthcare delivery with AI solutions",
        startTime: "11:45 AM",
        endTime: "12:45 PM",
        day: "Day 1",
        track: "Healthcare",
        speakers: ["Dr. Meera Singh", "Priya Sharma"]
      },
      {
        title: "Networking Lunch",
        description: "Traditional Odishan cuisine with networking opportunities",
        startTime: "1:00 PM",
        endTime: "2:00 PM",
        day: "Day 1",
        track: "Main",
        speakers: []
      },
      {
        title: "AI for Agriculture Workshop",
        description: "Hands-on workshop on AI applications in farming and crop management",
        startTime: "2:15 PM",
        endTime: "3:45 PM",
        day: "Day 1",
        track: "Agriculture",
        speakers: ["Arun Krishnan"]
      },
      {
        title: "Machine Learning in Enterprise",
        description: "Real-world implementations and case studies",
        startTime: "4:00 PM",
        endTime: "5:00 PM",
        day: "Day 1",
        track: "Main",
        speakers: ["Priya Sharma"]
      },
      // Day 2 Schedule
      {
        title: "Morning Yoga & Meditation",
        description: "Traditional wellness session to start the day",
        startTime: "8:00 AM",
        endTime: "9:00 AM",
        day: "Day 2",
        track: "Main",
        speakers: []
      },
      {
        title: "Ethical AI & Governance",
        description: "Building responsible AI systems for the future",
        startTime: "9:15 AM",
        endTime: "10:15 AM",
        day: "Day 2",
        track: "Main",
        speakers: ["Dr. Meera Singh"]
      },
      {
        title: "AI Startup Showcase",
        description: "Emerging AI startups from Odisha and India pitch their innovations",
        startTime: "10:30 AM",
        endTime: "12:00 PM",
        day: "Day 2",
        track: "Main",
        speakers: ["Arun Krishnan"]
      },
      {
        title: "Technical Deep Dive: Neural Networks",
        description: "Advanced technical session on deep learning architectures",
        startTime: "12:15 PM",
        endTime: "1:15 PM",
        day: "Day 2",
        track: "Healthcare",
        speakers: ["Dr. Raj Patel"]
      },
      {
        title: "Closing Ceremony",
        description: "Summit wrap-up with cultural performances and networking",
        startTime: "4:00 PM",
        endTime: "5:30 PM",
        day: "Day 2",
        track: "Main",
        speakers: ["Dr. Raj Patel", "Dr. Meera Singh", "Priya Sharma", "Arun Krishnan"]
      }
    ];

    sampleSpeakers.forEach(speaker => this.createSpeaker(speaker));
    sampleSchedule.forEach(item => this.createScheduleItem(item));
  }

  // Speakers
  async getSpeakers(): Promise<Speaker[]> {
    return Array.from(this.speakers.values());
  }

  async getSpeaker(id: string): Promise<Speaker | undefined> {
    return this.speakers.get(id);
  }

  async createSpeaker(insertSpeaker: InsertSpeaker): Promise<Speaker> {
    const id = randomUUID();
    const speaker: Speaker = {
      ...insertSpeaker,
      id,
      expertise: (insertSpeaker.expertise as string[]) || [],
      socialLinks: (insertSpeaker.socialLinks as Record<string, string>) || {},
      createdAt: new Date()
    };
    this.speakers.set(id, speaker);
    return speaker;
  }

  async deleteSpeaker(id: string): Promise<void> {
    this.speakers.delete(id);
  }

  // Registrations
  async getRegistrations(): Promise<Registration[]> {
    return Array.from(this.registrations.values());
  }

  async getRegistration(id: string): Promise<Registration | undefined> {
    return this.registrations.get(id);
  }

  async createRegistration(insertRegistration: InsertRegistration): Promise<Registration> {
    const id = randomUUID();
    const registration: Registration = {
      ...insertRegistration,
      id,
      dietaryPreferences: (insertRegistration.dietaryPreferences as string[]) || [],
      createdAt: new Date()
    };
    this.registrations.set(id, registration);
    return registration;
  }

  // Schedule
  async getScheduleItems(): Promise<ScheduleItem[]> {
    return Array.from(this.scheduleItems.values());
  }

  async getScheduleItem(id: string): Promise<ScheduleItem | undefined> {
    return this.scheduleItems.get(id);
  }

  async createScheduleItem(insertItem: InsertScheduleItem): Promise<ScheduleItem> {
    const id = randomUUID();
    const item: ScheduleItem = {
      ...insertItem,
      id,
      speakers: (insertItem.speakers as string[]) || [],
      createdAt: new Date()
    };
    this.scheduleItems.set(id, item);
    return item;
  }

  // Newsletter
  async getNewsletterSubscriptions(): Promise<Newsletter[]> {
    return Array.from(this.newsletters.values());
  }

  async subscribeNewsletter(insertNewsletter: InsertNewsletter): Promise<Newsletter> {
    const id = randomUUID();
    const newsletter: Newsletter = {
      ...insertNewsletter,
      id,
      subscribedAt: new Date(),
      isActive: true
    };
    this.newsletters.set(insertNewsletter.email, newsletter);
    return newsletter;
  }

  async unsubscribeNewsletter(email: string): Promise<void> {
    const newsletter = this.newsletters.get(email);
    if (newsletter) {
      newsletter.isActive = false;
      this.newsletters.set(email, newsletter);
    }
  }

  // Chatbot methods for MemStorage (in-memory implementation)
  private chatbotKnowledge: Map<string, ChatbotKnowledge> = new Map();
  private chatbotConversations: Map<string, ChatbotConversation> = new Map();

  async getChatbotKnowledge(): Promise<ChatbotKnowledge[]> {
    return Array.from(this.chatbotKnowledge.values()).filter(k => k.isActive);
  }

  async upsertChatbotKnowledge(insertKnowledge: InsertChatbotKnowledge): Promise<ChatbotKnowledge> {
    const existingKey = `${insertKnowledge.source}_${insertKnowledge.contentType}`;
    const existing = Array.from(this.chatbotKnowledge.values()).find(k => 
      k.source === insertKnowledge.source && k.contentType === insertKnowledge.contentType
    );

    if (existing) {
      const updated: ChatbotKnowledge = {
        ...existing,
        ...insertKnowledge,
        lastUpdated: new Date()
      };
      this.chatbotKnowledge.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const knowledge: ChatbotKnowledge = {
        ...insertKnowledge,
        id,
        lastUpdated: new Date(),
        isActive: insertKnowledge.isActive ?? true
      };
      this.chatbotKnowledge.set(id, knowledge);
      return knowledge;
    }
  }

  async createChatbotConversation(insertConversation: InsertChatbotConversation): Promise<ChatbotConversation> {
    const id = randomUUID();
    const conversation: ChatbotConversation = {
      ...insertConversation,
      id,
      timestamp: new Date()
    };
    this.chatbotConversations.set(id, conversation);
    return conversation;
  }

  async getChatbotConversations(sessionId?: string): Promise<ChatbotConversation[]> {
    const conversations = Array.from(this.chatbotConversations.values());
    if (sessionId) {
      return conversations.filter(c => c.sessionId === sessionId);
    }
    return conversations;
  }
}

export class DatabaseStorage implements IStorage {
  // Speakers
  async getSpeakers(): Promise<Speaker[]> {
    return await db.select().from(speakers).orderBy(speakers.createdAt);
  }

  async getSpeaker(id: string): Promise<Speaker | undefined> {
    const [speaker] = await db.select().from(speakers).where(eq(speakers.id, id));
    return speaker;
  }

  async createSpeaker(insertSpeaker: InsertSpeaker): Promise<Speaker> {
    const speakerData = {
      ...insertSpeaker,
      expertise: (insertSpeaker.expertise as string[]) || [],
      socialLinks: (insertSpeaker.socialLinks as Record<string, string>) || {}
    };
    const [speaker] = await db.insert(speakers).values([speakerData]).returning();
    return speaker;
  }

  async deleteSpeaker(id: string): Promise<void> {
    await db.delete(speakers).where(eq(speakers.id, id));
  }

  // Registrations
  async getRegistrations(): Promise<Registration[]> {
    return await db.select().from(registrations).orderBy(registrations.createdAt);
  }

  async getRegistration(id: string): Promise<Registration | undefined> {
    const [registration] = await db.select().from(registrations).where(eq(registrations.id, id));
    return registration;
  }

  async createRegistration(insertRegistration: InsertRegistration): Promise<Registration> {
    const registrationData = {
      ...insertRegistration,
      dietaryPreferences: (insertRegistration.dietaryPreferences as string[]) || []
    };
    const [registration] = await db.insert(registrations).values([registrationData]).returning();
    return registration;
  }

  // Schedule
  async getScheduleItems(): Promise<ScheduleItem[]> {
    return await db.select().from(scheduleItems).orderBy(scheduleItems.day, scheduleItems.startTime);
  }

  async getScheduleItem(id: string): Promise<ScheduleItem | undefined> {
    const [item] = await db.select().from(scheduleItems).where(eq(scheduleItems.id, id));
    return item;
  }

  async createScheduleItem(insertItem: InsertScheduleItem): Promise<ScheduleItem> {
    const itemData = {
      ...insertItem,
      speakers: (insertItem.speakers as string[]) || []
    };
    const [item] = await db.insert(scheduleItems).values([itemData]).returning();
    return item;
  }

  // Newsletter
  async getNewsletterSubscriptions(): Promise<Newsletter[]> {
    return await db.select().from(newsletters).orderBy(newsletters.subscribedAt);
  }

  async subscribeNewsletter(insertNewsletter: InsertNewsletter): Promise<Newsletter> {
    const [newsletter] = await db.insert(newsletters).values([insertNewsletter]).returning();
    return newsletter;
  }

  async unsubscribeNewsletter(email: string): Promise<void> {
    await db.update(newsletters)
      .set({ isActive: false })
      .where(eq(newsletters.email, email));
  }

  // Chatbot methods for DatabaseStorage
  async getChatbotKnowledge(): Promise<ChatbotKnowledge[]> {
    return await db.select().from(chatbotKnowledge)
      .where(eq(chatbotKnowledge.isActive, true))
      .orderBy(desc(chatbotKnowledge.lastUpdated));
  }

  async upsertChatbotKnowledge(insertKnowledge: InsertChatbotKnowledge): Promise<ChatbotKnowledge> {
    // Check if knowledge with same source and contentType exists
    const [existing] = await db.select().from(chatbotKnowledge)
      .where(eq(chatbotKnowledge.source, insertKnowledge.source))
      .where(eq(chatbotKnowledge.contentType, insertKnowledge.contentType));

    if (existing) {
      // Update existing knowledge
      const [updated] = await db.update(chatbotKnowledge)
        .set({
          content: insertKnowledge.content,
          lastUpdated: new Date(),
          isActive: insertKnowledge.isActive ?? true
        })
        .where(eq(chatbotKnowledge.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new knowledge
      const [knowledge] = await db.insert(chatbotKnowledge)
        .values([insertKnowledge])
        .returning();
      return knowledge;
    }
  }

  async createChatbotConversation(insertConversation: InsertChatbotConversation): Promise<ChatbotConversation> {
    const [conversation] = await db.insert(chatbotConversations)
      .values([insertConversation])
      .returning();
    return conversation;
  }

  async getChatbotConversations(sessionId?: string): Promise<ChatbotConversation[]> {
    if (sessionId) {
      return await db.select().from(chatbotConversations)
        .where(eq(chatbotConversations.sessionId, sessionId))
        .orderBy(desc(chatbotConversations.timestamp));
    }
    return await db.select().from(chatbotConversations)
      .orderBy(desc(chatbotConversations.timestamp));
  }
}

// Switch to database storage for persistence
export const storage = new DatabaseStorage();
