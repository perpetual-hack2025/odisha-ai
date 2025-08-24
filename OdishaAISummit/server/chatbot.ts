import { storage } from "./storage";

interface ParallelChatResponse {
  message: string;
  citations: string[];
  confidence?: number;
}

interface ParallelSearchResult {
  url: string;
  title: string;
  excerpt: string;
}

export class ChatbotService {
  private parallelApiKey: string;
  private baseUrl = "https://api.parallel.ai";

  constructor() {
    this.parallelApiKey = process.env.PARALLEL_API_KEY || '';
    if (!this.parallelApiKey) {
      console.warn("PARALLEL_API_KEY not configured - chatbot will use fallback responses");
    }
  }

  // Enhanced local response system with better question answering
  async generateResponse(userMessage: string, sessionId: string): Promise<{
    response: string;
    confidence: number;
    responseTime: number;
    citations: string[];
  }> {
    const startTime = Date.now();

    try {
      // Get relevant knowledge from our database
      const relevantKnowledge = await this.getRelevantKnowledge(userMessage);
      
      // Generate intelligent response using enhanced local system
      const response = await this.generateIntelligentResponse(userMessage, relevantKnowledge);
      const responseTime = Date.now() - startTime;

      // Store conversation in database
      await storage.createChatbotConversation({
        sessionId,
        userMessage,
        botResponse: response.text,
        responseTime: `${responseTime}ms`,
        confidence: response.confidence.toString()
      });

      return {
        response: response.text,
        confidence: response.confidence,
        responseTime,
        citations: response.citations
      };
    } catch (error) {
      console.error("Error generating chatbot response:", error);
      const fallbackResponse = "I'm having trouble processing your request right now. Please try rephrasing your question or ask about our speakers, schedule, or registration details.";
      
      return {
        response: fallbackResponse,
        confidence: 0.3,
        responseTime: Date.now() - startTime,
        citations: []
      };
    }
  }

  // Build context-aware prompt with website knowledge
  private buildContextualPrompt(userMessage: string, knowledge: any[]): string {
    const knowledgeContext = knowledge.length > 0 
      ? `\n\nRelevant information from the Odisha AI Summit website:\n${knowledge.map(k => `- ${k.content}`).join('\n')}`
      : '';

    // If knowledge is available, prioritize it in the response
    if (knowledge.length > 0 && knowledge[0].contentType === 'speaker') {
      return `You are an AI assistant for the Odisha AI Summit. Based on the speaker information available, please provide a detailed response about the person asked about.

Speaker Information: ${knowledge[0].content}

User Question: ${userMessage}

Provide a detailed response about this speaker based on the information provided.`;
    }

    return `You are an AI assistant for the Odisha AI Summit conference website. The summit is scheduled for December 21, 2025, at 9 AM IST in Bhubaneswar, Odisha.

Your role is to help visitors with information about:
- Conference speakers and their expertise
- Event schedule and timing
- Registration process and requirements
- Venue details and location in Bhubaneswar, Odisha
- General conference information

Please provide helpful, accurate responses based on the available information. If you don't have specific information, guide users on how to find it or contact organizers.

User Question: ${userMessage}${knowledgeContext}

Provide a helpful, conversational response that addresses the user's question:`;
  }

  // Call Parallel Chat API
  private async callParallelChatAPI(prompt: string): Promise<ParallelChatResponse> {
    const response = await fetch(`${this.baseUrl}/v1/chat`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.parallelApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        processor: "speed", // Fast responses for chat
        max_tokens: 500
      })
    });

    if (!response.ok) {
      throw new Error(`Parallel API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      message: data.message || data.choices?.[0]?.message?.content || "I'm sorry, I couldn't process your request.",
      citations: data.citations || [],
      confidence: data.confidence || 0.8
    };
  }

  // Search website content using Parallel Search API
  async searchWebsiteContent(query: string): Promise<ParallelSearchResult[]> {
    if (!this.parallelApiKey) {
      return [];
    }

    try {
      const response = await fetch(`${this.baseUrl}/v1/search`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.parallelApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `site:odisha-ai-summit ${query}`,
          num_results: 5,
          processor: "base"
        })
      });

      if (!response.ok) {
        console.error(`Parallel Search API error: ${response.status}`);
        return [];
      }

      const data = await response.json();
      return data.results || [];
    } catch (error) {
      console.error("Error searching website content:", error);
      return [];
    }
  }

  // Agentic AI: Search for speaker information from web sources
  async searchSpeakerInfo(speakerName: string): Promise<any> {
    if (!this.parallelApiKey) {
      return null;
    }

    try {
      const response = await fetch(`${this.baseUrl}/v1/search`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.parallelApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `"${speakerName}" AI artificial intelligence research professor university`,
          num_results: 10,
          processor: "detailed"
        })
      });

      if (!response.ok) {
        console.error(`Speaker search API error: ${response.status}`);
        return null;
      }

      const data = await response.json();
      return data.results || [];
    } catch (error) {
      console.error("Error searching speaker information:", error);
      return null;
    }
  }

  // Agentic AI: Automatically enrich speaker data with web research
  async enrichSpeakerData(speaker: any): Promise<void> {
    if (!this.parallelApiKey) return;

    console.log(`Enriching data for speaker: ${speaker.name}`);
    
    try {
      // Search for additional speaker information
      const searchResults = await this.searchSpeakerInfo(speaker.name);
      
      if (searchResults && searchResults.length > 0) {
        // Use Parallel Chat API to analyze and extract structured information
        const analysisPrompt = `Analyze the following search results about ${speaker.name} and extract key information:

Search Results:
${searchResults.slice(0, 5).map((result: any, idx: number) => 
  `${idx + 1}. ${result.title}: ${result.excerpt}`
).join('\n')}

Extract and format the following information in JSON:
{
  "currentPosition": "Current job title and institution",
  "expertise": ["area1", "area2", "area3"],
  "achievements": ["key achievement 1", "key achievement 2"],
  "researchFocus": "Main research areas",
  "background": "Educational and career background"
}

Only include verified information from the search results. Return valid JSON only.`;

        const enrichmentResponse = await this.callParallelChatAPI(analysisPrompt);
        
        try {
          const enrichedData = JSON.parse(enrichmentResponse.message);
          
          // Update speaker knowledge with enriched information
          const enrichedContent = `${speaker.name} is ${enrichedData.currentPosition}. Research Focus: ${enrichedData.researchFocus}. Background: ${enrichedData.background}. Key Achievements: ${enrichedData.achievements.join(', ')}. Expertise: ${enrichedData.expertise.join(', ')}. Speaking at Odisha AI Summit 2025.`;
          
          await storage.upsertChatbotKnowledge({
            content: enrichedContent,
            source: `enriched_speaker_${speaker.id}`,
            contentType: 'speaker',
            isActive: true
          });
          
          console.log(`Successfully enriched data for ${speaker.name}`);
        } catch (parseError) {
          console.log(`Could not parse enrichment data for ${speaker.name}, using basic info`);
        }
      }
    } catch (error) {
      console.error(`Error enriching speaker data for ${speaker.name}:`, error);
    }
  }

  // Get relevant knowledge from database
  private async getRelevantKnowledge(userMessage: string): Promise<any[]> {
    try {
      // Enhanced keyword matching with speaker name recognition
      const lowerMessage = userMessage.toLowerCase();
      const knowledge = await storage.getChatbotKnowledge();
      
      // First, try to find exact matches for speaker names
      const cleanedQuery = lowerMessage.replace(/who is |tell me about |about |what about /g, '').trim();
      const speakerMatch = knowledge.filter(item => 
        item.contentType === 'speaker' && 
        (item.content.toLowerCase().includes(cleanedQuery) ||
         cleanedQuery.split(' ').some(word => word.length > 2 && item.content.toLowerCase().includes(word)))
      );
      
      if (speakerMatch.length > 0) {
        return speakerMatch.slice(0, 3);
      }
      
      // Then try keyword matching
      const keywords = userMessage.toLowerCase().split(' ').filter(word => word.length > 3);
      return knowledge.filter(item => 
        keywords.some(keyword => 
          item.content.toLowerCase().includes(keyword)
        )
      ).slice(0, 5);
    } catch (error) {
      console.error("Error getting relevant knowledge:", error);
      return [];
    }
  }

  // Enhanced intelligent response system
  private async generateIntelligentResponse(userMessage: string, knowledge: any[]): Promise<{
    text: string;
    confidence: number;
    citations: string[];
  }> {
    const lowerMessage = userMessage.toLowerCase();
    const words = lowerMessage.split(' ');

    // Speaker-specific queries with enhanced matching
    const speakerPatterns = [
      { names: ['prasanta', 'mohapatra'], pattern: /prasanta|mohapatra/i },
      { names: ['chitta', 'baral'], pattern: /chitta|baral/i },
      { names: ['ashutosh', 'dutta'], pattern: /ashutosh|dutta/i }
    ];

    for (const speakerPattern of speakerPatterns) {
      if (speakerPattern.pattern.test(userMessage)) {
        const speakers = await storage.getSpeakers();
        const speaker = speakers.find(s => 
          speakerPattern.names.some(name => s.name.toLowerCase().includes(name))
        );
        
        if (speaker) {
          const response = this.formatSpeakerResponse(speaker, userMessage);
          return {
            text: response,
            confidence: 0.9,
            citations: [`Speaker Database: ${speaker.name}`]
          };
        }
      }
    }

    // Enhanced topic-based responses
    const topicResponses = [
      {
        keywords: ['speaker', 'speakers', 'presenter', 'presenters'],
        response: async () => {
          const speakers = await storage.getSpeakers();
          if (speakers.length === 0) {
            return `We're currently updating our speaker lineup for the Odisha AI Summit. Please check back soon for announcements about our featured speakers!`;
          }
          
          const speakerList = speakers.map(s => `${s.name} (${s.title} at ${s.company})`).join(', ');
          return `The Odisha AI Summit features ${speakers.length} distinguished speakers including ${speakerList}. Each speaker brings unique expertise in artificial intelligence, machine learning, and related technologies.`;
        },
        confidence: 0.8
      },
      {
        keywords: ['schedule', 'time', 'when', 'date', 'timing'],
        response: async () => `The Odisha AI Summit is scheduled for December 21, 2025, starting at 9:00 AM IST in Bhubaneswar, Odisha. The event will feature keynote presentations, technical sessions, and networking opportunities throughout the day.`,
        confidence: 0.9
      },
      {
        keywords: ['registration', 'register', 'sign up', 'signup', 'participate', 'fee', 'cost', 'price', 'payment'],
        response: async () => `Registration for the Odisha AI Summit is completely free! You can register through our website form. Due to limited seating, we recommend registering early to secure your spot at this premier AI event. There are no registration fees or charges.`,
        confidence: 0.9
      },
      {
        keywords: ['location', 'venue', 'where', 'place', 'bhubaneswar'],
        response: async () => `The Odisha AI Summit will be held in Bhubaneswar, the capital city of Odisha, India. Bhubaneswar is easily accessible by air through Biju Patnaik International Airport, by rail through Bhubaneswar Railway Station, and by road from major cities. Specific venue details will be shared with registered participants.`,
        confidence: 0.9
      },
      {
        keywords: ['ai', 'artificial intelligence', 'machine learning', 'ml', 'technology'],
        response: async () => `The Odisha AI Summit focuses on cutting-edge developments in artificial intelligence and machine learning. Topics include deep learning, natural language processing, computer vision, AI ethics, and practical AI applications across industries. Our speakers are leading researchers and practitioners in these fields.`,
        confidence: 0.7
      },
      {
        keywords: ['contact', 'help', 'support', 'question', 'info'],
        response: async () => `For questions about the Odisha AI Summit, you can reach out through our contact form on the website. Our organizing team is here to help with registration, speaker information, venue details, and any other inquiries you may have.`,
        confidence: 0.8
      }
    ];

    // Find matching topic
    for (const topic of topicResponses) {
      if (topic.keywords.some(keyword => lowerMessage.includes(keyword))) {
        const responseText = await topic.response();
        return {
          text: responseText,
          confidence: topic.confidence,
          citations: ['Conference Information Database']
        };
      }
    }

    // Use knowledge base information
    if (knowledge.length > 0) {
      const mostRelevant = knowledge[0];
      if (mostRelevant.contentType === 'speaker') {
        return {
          text: mostRelevant.content,
          confidence: 0.8,
          citations: [`Knowledge Base: ${mostRelevant.source}`]
        };
      }
      
      return {
        text: `Based on our conference information: ${mostRelevant.content}`,
        confidence: 0.7,
        citations: [`Knowledge Base: ${mostRelevant.contentType}`]
      };
    }

    // Default helpful response
    return {
      text: `Welcome to the Odisha AI Summit! This premier artificial intelligence conference is scheduled for December 21, 2025, in Bhubaneswar, Odisha. I can help you with information about our speakers, schedule, registration process, venue details, and conference topics. What specific information would you like to know?`,
      confidence: 0.6,
      citations: []
    };
  }

  // Format speaker-specific responses based on query type
  private formatSpeakerResponse(speaker: any, userMessage: string): string {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('research') || lowerMessage.includes('work') || lowerMessage.includes('achievement')) {
      return `${speaker.name} is ${speaker.title} at ${speaker.company}. His research and professional background: ${speaker.bio} He specializes in ${speaker.expertise.join(', ')}, making him a valuable contributor to the AI Summit discussions.`;
    }
    
    if (lowerMessage.includes('expertise') || lowerMessage.includes('expert') || lowerMessage.includes('field')) {
      return `${speaker.name} is an expert in ${speaker.expertise.join(', ')}. As ${speaker.title} at ${speaker.company}, he brings extensive knowledge in these areas to the Odisha AI Summit.`;
    }
    
    if (lowerMessage.includes('who is') || lowerMessage.includes('about')) {
      return `${speaker.name} is ${speaker.title} at ${speaker.company}. ${speaker.bio} His areas of expertise include ${speaker.expertise.join(', ')}. He will be speaking at the Odisha AI Summit on December 21, 2025.`;
    }
    
    // Default comprehensive response
    return `${speaker.name} is ${speaker.title} at ${speaker.company}. ${speaker.bio} He specializes in ${speaker.expertise.join(', ')} and will be presenting at the Odisha AI Summit scheduled for December 21, 2025, in Bhubaneswar, Odisha.`;
  }

  // Auto-update knowledge base from website content
  async updateKnowledgeBase(): Promise<void> {
    try {
      console.log("Updating chatbot knowledge base...");

      // Update speaker information with detailed content
      const speakers = await storage.getSpeakers();
      for (const speaker of speakers) {
        // Basic speaker information
        await storage.upsertChatbotKnowledge({
          content: `${speaker.name} is ${speaker.title} at ${speaker.company}. Bio: ${speaker.bio} His expertise areas include: ${speaker.expertise.join(', ')}. He is speaking at the Odisha AI Summit scheduled for December 21, 2025.`,
          source: `speaker_${speaker.id}`,
          contentType: 'speaker',
          isActive: true
        });

        // Agentic enhancement: Automatically enrich with web research
        await this.enrichSpeakerData(speaker);
      }

      // Update schedule information
      const scheduleItems = await storage.getScheduleItems();
      for (const item of scheduleItems) {
        await storage.upsertChatbotKnowledge({
          content: `${item.title}: ${item.description}. Scheduled for ${item.day} from ${item.startTime} to ${item.endTime} in ${item.track} track.`,
          source: 'database_schedule',
          contentType: 'schedule',
          isActive: true
        });
      }

      // Add general conference information including free registration
      await storage.upsertChatbotKnowledge({
        content: `The Odisha AI Summit is a premier artificial intelligence conference scheduled for December 21, 2025, at 9:00 AM IST in Bhubaneswar, Odisha. The event brings together AI experts, researchers, and industry leaders. Registration is completely free with no charges or fees.`,
        source: 'conference_info',
        contentType: 'general',
        isActive: true
      });

      await storage.upsertChatbotKnowledge({
        content: `Registration for the Odisha AI Summit is completely free! There are no registration fees, charges, or payment required. Participants can register through the website form at no cost.`,
        source: 'registration_info',
        contentType: 'registration',
        isActive: true
      });

      console.log("Knowledge base updated successfully");
    } catch (error) {
      console.error("Error updating knowledge base:", error);
    }
  }

  // Agentic AI: Auto-discover and suggest new speakers
  async discoverSpeakers(topic: string = "artificial intelligence researchers professors"): Promise<any[]> {
    if (!this.parallelApiKey) {
      console.log("Parallel API key required for speaker discovery");
      return [];
    }

    try {
      console.log(`Discovering speakers for topic: ${topic}`);
      
      const searchResults = await fetch(`${this.baseUrl}/v1/search`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.parallelApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `"AI researchers" "artificial intelligence" professors universities 2024 2025`,
          num_results: 15,
          processor: "detailed"
        })
      });

      if (!searchResults.ok) {
        console.error("Speaker discovery search failed");
        return [];
      }

      const searchData = await searchResults.json();
      const results = searchData.results || [];

      // Use AI to analyze and extract speaker candidates
      const analysisPrompt = `Analyze these search results and identify potential AI conference speakers:

${results.slice(0, 10).map((result: any, idx: number) => 
  `${idx + 1}. ${result.title}: ${result.excerpt}`
).join('\n')}

Extract a JSON list of potential speakers with this format:
[
  {
    "name": "Full Name",
    "title": "Job Title",
    "company": "Institution/Company",
    "expertise": ["AI area 1", "AI area 2"],
    "relevance": "Why suitable for AI summit"
  }
]

Only include real people with verifiable AI/ML expertise. Return valid JSON array only.`;

      const analysisResponse = await this.callParallelChatAPI(analysisPrompt);
      
      try {
        const candidates = JSON.parse(analysisResponse.message);
        console.log(`Discovered ${candidates.length} potential speakers`);
        return Array.isArray(candidates) ? candidates : [];
      } catch (parseError) {
        console.log("Could not parse speaker discovery results");
        return [];
      }
    } catch (error) {
      console.error("Error in speaker discovery:", error);
      return [];
    }
  }

  // Agentic AI: Smart response with real-time research
  async generateAgenticResponse(userMessage: string, sessionId: string): Promise<{
    response: string;
    confidence: number;
    responseTime: number;
    citations: string[];
    researchPerformed?: boolean;
  }> {
    const startTime = Date.now();

    try {
      // First check existing knowledge
      const existingKnowledge = await this.getRelevantKnowledge(userMessage);
      
      // If we have good knowledge, use it
      if (existingKnowledge.length > 0 && existingKnowledge[0].contentType === 'speaker') {
        const response = await this.generateResponse(userMessage, sessionId);
        return { ...response, researchPerformed: false };
      }

      // If asking about speakers we don't know well, do real-time research
      const lowerMessage = userMessage.toLowerCase();
      if ((lowerMessage.includes('who is') || lowerMessage.includes('tell me about')) && 
          lowerMessage.includes('speaker')) {
        
        console.log("Performing real-time research for speaker query");
        
        // Extract speaker name from query
        const nameMatch = userMessage.match(/(?:who is|about)\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/i);
        if (nameMatch) {
          const speakerName = nameMatch[1];
          const searchResults = await this.searchSpeakerInfo(speakerName);
          
          if (searchResults && searchResults.length > 0) {
            // Generate response with fresh research
            const researchPrompt = `Based on real-time research about ${speakerName}, provide a comprehensive response:

Research Results:
${searchResults.slice(0, 3).map((result: any, idx: number) => 
  `${idx + 1}. ${result.title}: ${result.excerpt}`
).join('\n')}

User Question: ${userMessage}

Provide a detailed, informative response about this person's background, expertise, and relevance to AI/technology. Include specific details from the research.`;

            const researchResponse = await this.callParallelChatAPI(researchPrompt);
            
            // Store the new knowledge for future use
            await storage.upsertChatbotKnowledge({
              content: `${speakerName}: ${researchResponse.message}`,
              source: `realtime_research_${Date.now()}`,
              contentType: 'speaker',
              isActive: true
            });

            const responseTime = Date.now() - startTime;
            return {
              response: researchResponse.message,
              confidence: researchResponse.confidence || 0.9,
              responseTime,
              citations: researchResponse.citations || [],
              researchPerformed: true
            };
          }
        }
      }

      // Fall back to standard response
      const response = await this.generateResponse(userMessage, sessionId);
      return { ...response, researchPerformed: false };
      
    } catch (error) {
      console.error("Error in agentic response:", error);
      const fallbackResponse = await this.generateResponse(userMessage, sessionId);
      return { ...fallbackResponse, researchPerformed: false };
    }
  }
}

export const chatbotService = new ChatbotService();