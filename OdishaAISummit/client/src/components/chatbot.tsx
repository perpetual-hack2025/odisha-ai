import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, Send, X, Bot, User, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  confidence?: number;
  citations?: string[];
}

interface ChatbotResponse {
  response: string;
  sessionId: string;
  confidence: number;
  responseTime: number;
  citations: string[];
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Welcome message when chatbot opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        content: "Hello! I'm your AI assistant for the Odisha AI Summit. I can help you with information about speakers, schedule, registration, venue details, and more. What would you like to know?",
        isUser: false,
        timestamp: new Date(),
        confidence: 1.0
      }]);
    }
  }, [isOpen, messages.length]);

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string): Promise<ChatbotResponse> => {
      const response = await apiRequest("POST", "/api/chatbot/message", {
        message,
        sessionId: sessionId || undefined
      });
      return await response.json();
    },
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      
      // Add bot response
      const botMessage: Message = {
        id: Date.now().toString(),
        content: data.response,
        isUser: false,
        timestamp: new Date(),
        confidence: data.confidence,
        citations: data.citations
      };
      
      setMessages(prev => [...prev, botMessage]);
    },
    onError: (error) => {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        content: "I apologize, but I'm experiencing technical difficulties. Please try again or contact our support team.",
        isUser: false,
        timestamp: new Date(),
        confidence: 0.1
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || sendMessageMutation.isPending) return;

    // Add user message immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      content: input.trim(),
      isUser: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    
    // Send to API
    sendMessageMutation.mutate(input.trim());
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getConfidenceColor = (confidence?: number) => {
    if (!confidence) return "text-gray-500";
    if (confidence >= 0.8) return "text-green-600";
    if (confidence >= 0.6) return "text-yellow-600";
    return "text-red-500";
  };

  return (
    <>
      {/* Chatbot Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          size="lg"
          className={cn(
            "h-14 w-14 rounded-full shadow-lg transition-all duration-200",
            isOpen ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"
          )}
          data-testid="chatbot-toggle"
        >
          {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        </Button>
      </div>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-40 w-96 h-[500px] shadow-2xl rounded-lg overflow-hidden border" data-testid="chatbot-window">
          <Card className="h-full flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-4">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                <div>
                  <h3 className="font-semibold">AI Summit Assistant</h3>
                  <p className="text-xs opacity-90">Smart AI • Enhanced Q&A</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-2",
                    message.isUser ? "justify-end" : "justify-start"
                  )}
                >
                  {!message.isUser && (
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-blue-600" />
                    </div>
                  )}
                  
                  <div
                    className={cn(
                      "max-w-[80%] rounded-lg p-3 text-sm",
                      message.isUser 
                        ? "bg-blue-600 text-white" 
                        : "bg-gray-100 text-gray-900"
                    )}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    
                    {/* Message metadata */}
                    <div className={cn(
                      "flex items-center justify-between mt-2 text-xs",
                      message.isUser ? "text-blue-100" : "text-gray-500"
                    )}>
                      <span>{formatTimestamp(message.timestamp)}</span>
                      {message.confidence && (
                        <span className={getConfidenceColor(message.confidence)}>
                          {Math.round(message.confidence * 100)}% confidence
                        </span>
                      )}
                    </div>

                    {/* Citations */}
                    {message.citations && message.citations.length > 0 && (
                      <div className="mt-2 text-xs text-gray-600">
                        <details>
                          <summary className="cursor-pointer hover:text-gray-800">
                            Sources ({message.citations.length})
                          </summary>
                          <ul className="mt-1 space-y-1">
                            {message.citations.map((citation, idx) => (
                              <li key={idx} className="truncate">
                                • {citation}
                              </li>
                            ))}
                          </ul>
                        </details>
                      </div>
                    )}
                  </div>

                  {message.isUser && (
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                  )}
                </div>
              ))}
              
              {/* Loading indicator */}
              {sendMessageMutation.isPending && (
                <div className="flex justify-start gap-2">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Bot className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="bg-gray-100 rounded-lg p-3 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-gray-600">Thinking...</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </CardContent>

            {/* Input Form */}
            <div className="border-t p-4">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about speakers, schedule, registration..."
                  disabled={sendMessageMutation.isPending}
                  className="flex-1"
                  data-testid="chatbot-input"
                />
                <Button 
                  type="submit" 
                  size="sm"
                  disabled={!input.trim() || sendMessageMutation.isPending}
                  data-testid="chatbot-send"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
              
              {/* Status indicator */}
              <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                AI Assistant Online • Responses in ~2-5s
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}