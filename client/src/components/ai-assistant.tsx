import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Bot, Languages, FileText, Send } from "lucide-react";

interface AIAssistantProps {
  selectedText: string;
}

interface AIResponse {
  type: 'translate' | 'summarize' | 'chat';
  content: string;
  timestamp: Date;
}

export default function AIAssistant({ selectedText }: AIAssistantProps) {
  const [responses, setResponses] = useState<AIResponse[]>([]);
  const [chatInput, setChatInput] = useState("");
  const { toast } = useToast();

  const translateMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/ai/translate", {
        text,
        targetLanguage: "Arabic"
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResponses(prev => [...prev, {
        type: 'translate',
        content: data.translatedText,
        timestamp: new Date()
      }]);
    },
    onError: () => {
      toast({
        title: "Translation Error",
        description: "Failed to translate text",
        variant: "destructive",
      });
    },
  });

  const summarizeMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/ai/summarize", {
        text
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResponses(prev => [...prev, {
        type: 'summarize',
        content: data.summary,
        timestamp: new Date()
      }]);
    },
    onError: () => {
      toast({
        title: "Summarization Error",
        description: "Failed to summarize text",
        variant: "destructive",
      });
    },
  });

  const handleTranslate = () => {
    if (selectedText.trim()) {
      translateMutation.mutate(selectedText);
    } else {
      toast({
        title: "No Text Selected",
        description: "Please select text in the PDF to translate",
        variant: "destructive",
      });
    }
  };

  const handleSummarize = () => {
    if (selectedText.trim()) {
      summarizeMutation.mutate(selectedText);
    } else {
      toast({
        title: "No Text Selected",
        description: "Please select text in the PDF to summarize",
        variant: "destructive",
      });
    }
  };

  const handleChatSubmit = () => {
    if (chatInput.trim()) {
      // Mock chat response
      setResponses(prev => [...prev, {
        type: 'chat',
        content: `Here's an explanation about "${chatInput}": This is a mock response from the AI assistant. In a real implementation, this would connect to an actual AI service.`,
        timestamp: new Date()
      }]);
      setChatInput("");
    }
  };

  return (
    <Card className="ai-panel h-full" data-testid="ai-assistant">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">AI Assistant</h3>
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200"
              onClick={handleTranslate}
              disabled={translateMutation.isPending || !selectedText}
              data-testid="translate-button"
            >
              {translateMutation.isPending ? (
                <div className="spinner mr-1" />
              ) : (
                <Languages className="w-4 h-4 mr-1" />
              )}
              Translate
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="bg-green-100 text-green-700 border-green-200 hover:bg-green-200"
              onClick={handleSummarize}
              disabled={summarizeMutation.isPending || !selectedText}
              data-testid="summarize-button"
            >
              {summarizeMutation.isPending ? (
                <div className="spinner mr-1" />
              ) : (
                <FileText className="w-4 h-4 mr-1" />
              )}
              Summarize
            </Button>
          </div>
        </div>
      </div>

      <CardContent className="p-4 h-[calc(100%-8rem)] overflow-y-auto">
        {responses.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <Bot className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-sm">Select text and choose an action to get AI assistance</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="ai-responses">
            {responses.map((response, index) => (
              <div
                key={index}
                className={`ai-response ${response.type} rounded-lg p-4`}
                data-testid={`ai-response-${index}`}
              >
                <div className="flex items-start space-x-3">
                  <Bot className="w-5 h-5 text-primary mt-1" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-2">
                      {response.type === 'translate' && 'Translation to Arabic:'}
                      {response.type === 'summarize' && 'Summary:'}
                      {response.type === 'chat' && 'AI Response:'}
                    </p>
                    <p 
                      className={`text-sm text-gray-700 leading-relaxed ${
                        response.type === 'translate' ? 'direction-rtl' : ''
                      }`}
                    >
                      {response.content}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {response.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Ask a question about this content..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
            className="flex-1"
            data-testid="chat-input"
          />
          <Button 
            size="sm" 
            onClick={handleChatSubmit}
            disabled={!chatInput.trim()}
            data-testid="send-chat"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
