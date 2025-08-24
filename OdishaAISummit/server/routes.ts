import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRegistrationSchema, insertSpeakerSchema, insertScheduleItemSchema, insertNewsletterSchema } from "@shared/schema";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { body, param, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import { chatbotService } from "./chatbot";

// Admin rate limiter with environment configuration
const adminLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.ADMIN_RATE_LIMIT_MAX || '10'),
  message: {
    error: "Too many admin requests from this IP",
    retryAfter: Math.ceil(parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000') / 1000)
  },
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint (no auth required)
  app.get('/health', (req, res) => {
    res.json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    });
  });

  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'healthy',
      database: 'connected', // TODO: Add actual DB health check
      timestamp: new Date().toISOString()
    });
  });
  // Admin authentication middleware with enhanced security
  const requireAdminAuth = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    const { username, password } = req.body || {};
    
    // Check for proper admin credentials from environment or fallback
    const adminUsername = process.env.ADMIN_USERNAME || 'summit_admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Odisha@AI2025$';
    
    // Support both header and body authentication
    let isValidAuth = false;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      // Basic auth support for API clients
      const token = authHeader.substring(7);
      const decoded = Buffer.from(token, 'base64').toString().split(':');
      isValidAuth = decoded[0] === adminUsername && decoded[1] === adminPassword;
    } else if (username && password) {
      // Form-based auth
      isValidAuth = username === adminUsername && password === adminPassword;
    }
    
    if (isValidAuth) {
      next();
    } else {
      // Log authentication attempts for security monitoring
      console.warn(`Failed admin authentication attempt from IP: ${req.ip} at ${new Date().toISOString()}`);
      res.status(401).json({ 
        message: "Authentication required",
        timestamp: new Date().toISOString()
      });
    }
  };

  // Admin login route with rate limiting
  app.post("/api/admin/login", adminLimiter, requireAdminAuth, async (req, res) => {
    res.json({ message: "Login successful", role: "admin" });
  });

  // Speakers routes - restrict methods
  app.get("/api/speakers", async (_req, res) => {
    try {
      const speakers = await storage.getSpeakers();
      res.json(speakers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch speakers" });
    }
  });

  app.get("/api/speakers/:id", async (req, res) => {
    try {
      const speaker = await storage.getSpeaker(req.params.id);
      if (!speaker) {
        return res.status(404).json({ message: "Speaker not found" });
      }
      res.json(speaker);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch speaker" });
    }
  });

  app.post("/api/speakers", adminLimiter, requireAdminAuth, async (req, res) => {
    try {
      const validatedData = insertSpeakerSchema.parse(req.body);
      const speaker = await storage.createSpeaker(validatedData);
      res.status(201).json(speaker);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create speaker" });
    }
  });

  app.delete("/api/speakers/:id", adminLimiter, requireAdminAuth, async (req, res) => {
    try {
      const speaker = await storage.getSpeaker(req.params.id);
      if (!speaker) {
        return res.status(404).json({ message: "Speaker not found" });
      }
      await storage.deleteSpeaker(req.params.id);
      res.json({ message: "Speaker deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete speaker" });
    }
  });

  // Registration routes - Admin only
  app.get("/api/registrations", adminLimiter, requireAdminAuth, async (_req, res) => {
    try {
      const registrations = await storage.getRegistrations();
      res.json(registrations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch registrations" });
    }
  });

  app.post("/api/registrations", async (req, res) => {
    try {
      const validatedData = insertRegistrationSchema.parse(req.body);
      const registration = await storage.createRegistration(validatedData);
      res.status(201).json(registration);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create registration" });
    }
  });

  // Schedule routes
  app.get("/api/schedule", async (_req, res) => {
    try {
      const scheduleItems = await storage.getScheduleItems();
      res.json(scheduleItems);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch schedule" });
    }
  });

  app.post("/api/schedule", adminLimiter, requireAdminAuth, async (req, res) => {
    try {
      const validatedData = insertScheduleItemSchema.parse(req.body);
      const item = await storage.createScheduleItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create schedule item" });
    }
  });

  // Newsletter routes
  app.post("/api/newsletter/subscribe", async (req, res) => {
    try {
      const validatedData = insertNewsletterSchema.parse(req.body);
      const newsletter = await storage.subscribeNewsletter(validatedData);
      res.status(201).json({ message: "Successfully subscribed to newsletter", subscription: newsletter });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      // Handle duplicate email constraint
      if (error instanceof Error && error.message.includes('duplicate key value violates unique constraint')) {
        return res.status(409).json({ message: "Email already subscribed" });
      }
      res.status(500).json({ message: "Failed to subscribe to newsletter" });
    }
  });

  app.get("/api/newsletter/subscriptions", adminLimiter, requireAdminAuth, async (_req, res) => {
    try {
      const subscriptions = await storage.getNewsletterSubscriptions();
      res.json(subscriptions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch newsletter subscriptions" });
    }
  });

  // Chatbot routes - Enhanced with agentic capabilities
  app.post('/api/chatbot/message', async (req, res) => {
    try {
      const { message, sessionId } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: 'Message is required' });
      }
      
      const session = sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Use enhanced local response system
      const response = await chatbotService.generateResponse(message, session);
      
      res.json({
        response: response.response,
        sessionId: session,
        confidence: response.confidence,
        responseTime: response.responseTime,
        citations: response.citations
      });
    } catch (error) {
      console.error('Chatbot error:', error);
      res.status(500).json({ message: 'Failed to process message' });
    }
  });

  // Update chatbot knowledge (admin only)
  app.post('/api/chatbot/update-knowledge', adminLimiter, requireAdminAuth, async (req, res) => {
    try {
      await chatbotService.updateKnowledgeBase();
      res.json({ message: 'Knowledge base updated successfully' });
    } catch (error) {
      console.error('Knowledge update error:', error);
      res.status(500).json({ message: 'Failed to update knowledge base' });
    }
  });

  // Get chatbot conversations (admin only)
  app.get('/api/chatbot/conversations', adminLimiter, requireAdminAuth, async (req, res) => {
    try {
      const { sessionId } = req.query;
      const conversations = await storage.getChatbotConversations(sessionId as string);
      res.json(conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ message: 'Failed to fetch conversations' });
    }
  });

  // Agentic AI: Speaker discovery endpoint
  app.post('/api/chatbot/discover-speakers', adminLimiter, requireAdminAuth, async (req, res) => {
    try {
      const { topic } = req.body;
      const candidates = await chatbotService.discoverSpeakers(topic);
      res.json({ 
        message: `Discovered ${candidates.length} speaker candidates`,
        candidates: candidates.slice(0, 10) // Limit to top 10
      });
    } catch (error) {
      console.error('Speaker discovery error:', error);
      res.status(500).json({ message: 'Failed to discover speakers' });
    }
  });

  // Agentic AI: Auto-enrich all speakers
  app.post('/api/chatbot/enrich-speakers', adminLimiter, requireAdminAuth, async (req, res) => {
    try {
      const speakers = await storage.getSpeakers();
      let enrichedCount = 0;
      
      for (const speaker of speakers) {
        await chatbotService.enrichSpeakerData(speaker);
        enrichedCount++;
      }
      
      res.json({ 
        message: `Successfully enriched ${enrichedCount} speakers with web research`,
        enrichedCount 
      });
    } catch (error) {
      console.error('Speaker enrichment error:', error);
      res.status(500).json({ message: 'Failed to enrich speaker data' });
    }
  });

  // Restrict HTTP methods for specific endpoints
  app.use('/api/speakers', (req, res, next) => {
    const allowedMethods = ['GET', 'POST', 'DELETE', 'OPTIONS'];
    if (!allowedMethods.includes(req.method)) {
      return res.status(405).json({ message: 'Method not allowed' });
    }
    next();
  });

  app.use('/api/registrations', (req, res, next) => {
    const allowedMethods = ['GET', 'POST', 'OPTIONS'];
    if (!allowedMethods.includes(req.method)) {
      return res.status(405).json({ message: 'Method not allowed' });
    }
    next();
  });

  const httpServer = createServer(app);
  
  // Handle 404s for API routes (must be last)
  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'API endpoint not found' });
  });
  
  return httpServer;
}
