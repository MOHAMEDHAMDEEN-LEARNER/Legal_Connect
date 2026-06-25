'use client';

import { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

type Message = {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  caseData?: any;
};

type TabType = 'laws' | 'cases';

export default function AIAssistant() {
  const [activeTab, setActiveTab] = useState<TabType>('laws');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchUser();
    loadChatHistory();
  }, [activeTab]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) setUserId(user.id);
  };

  const loadChatHistory = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (activeTab === 'laws') {
        // Load law chat history
        const { data, error } = await supabase
          .from('law_chat_history')
          .select('*')
          .eq('lawyer_id', user.id)
          .order('created_at', { ascending: true })
          .limit(50);

        if (error) {
          console.log('Law chat history not available:', error.message);
          return;
        }

        const formattedMessages: Message[] = [];
        data?.forEach((chat) => {
          formattedMessages.push({
            id: `q-${chat.id}`,
            type: 'user',
            content: chat.question,
            timestamp: new Date(chat.created_at),
          });
          formattedMessages.push({
            id: `a-${chat.id}`,
            type: 'ai',
            content: chat.response,
            timestamp: new Date(chat.created_at),
          });
        });

        setMessages(formattedMessages);
      } else {
        // Load case chat history
        const { data, error } = await supabase
          .from('case_chat_history')
          .select('*')
          .eq('lawyer_id', user.id)
          .order('created_at', { ascending: true })
          .limit(50);

        if (error) {
          console.log('Case chat history not available:', error.message);
          return;
        }

        const formattedMessages: Message[] = [];
        data?.forEach((chat) => {
          formattedMessages.push({
            id: `q-${chat.id}`,
            type: 'user',
            content: chat.query,
            timestamp: new Date(chat.created_at),
          });
          // Add AI response with cases
          if (chat.response_cases && chat.response_cases.length > 0) {
            formattedMessages.push({
              id: `a-${chat.id}`,
              type: 'ai',
              content: 'Here are the relevant cases I found:',
              timestamp: new Date(chat.created_at),
              caseData: chat.response_cases,
            });
          }
        });

        setMessages(formattedMessages);
      }
    } catch (error) {
      console.log('Error loading chat history:', error);
    }
  };

  const generateLawResponse = async (question: string): Promise<string> => {
    try {
      console.log('🔍 Sending message to webhook:', question);
      
      // Call the webhook API route
      const response = await fetch('/api/chat/webhook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: question,
          userId: userId,
        }),
      });

      console.log('📡 Response status:', response.status);

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          const errorText = await response.text();
          console.error('❌ Non-JSON error response:', errorText);
          throw new Error(`Webhook error (${response.status}): ${errorText || response.statusText}`);
        }
        
        console.error('❌ Webhook API error:', errorData);
        const errorMessage = errorData.error || errorData.message || 'Failed to get response from AI';
        const details = errorData.details ? `\n\nDetails: ${errorData.details}` : '';
        throw new Error(errorMessage + details);
      }

      const data = await response.json();
      console.log('✅ Received webhook response:', data);
      
      // Extract the response text from the webhook response
      // Try multiple possible response fields
      const responseText = data.response || 
                          data.data?.response || 
                          data.message || 
                          data.data?.message || 
                          data.text ||
                          'No response received from AI assistant';
      
      console.log('📝 Extracted response text:', responseText);
      return responseText;
    } catch (error) {
      console.error('❌ Error calling webhook:', error);
      
      // Return a more descriptive error message
      if (error instanceof Error) {
        return `❌ Error: ${error.message}\n\nPlease check:\n1. Is the ngrok tunnel active?\n2. Is the webhook endpoint working?\n3. Check the browser console for more details.`;
      }
      
      return 'Sorry, I encountered an unexpected error while processing your request. Please try again.';
    }
  };

  const generateCaseResponse = async (query: string): Promise<any[]> => {
    // Simulated case search - replace with actual RAG implementation
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return [
      {
        title: 'State of Maharashtra vs. Public at Large',
        court: 'Supreme Court of India',
        year: 2023,
        summary: 'Landmark judgment on environmental protection and public interest litigation.',
        relevance: 92,
        citation: '2023 SCR 145'
      },
      {
        title: 'Rajesh Kumar vs. Union of India',
        court: 'Delhi High Court',
        year: 2022,
        summary: 'Case concerning fundamental rights and state obligations.',
        relevance: 85,
        citation: '2022 DHC 892'
      },
      {
        title: 'ABC Corporation vs. Tax Department',
        court: 'Bombay High Court',
        year: 2021,
        summary: 'Important precedent for corporate tax litigation.',
        relevance: 78,
        citation: '2021 BHC 567'
      }
    ];
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !userId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      let aiResponse: Message;
      
      if (activeTab === 'laws') {
        const response = await generateLawResponse(inputMessage);
        
        // Save to database
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase.from('law_chat_history').insert({
            lawyer_id: user.id,
            question: inputMessage,
            response: response,
          });
          if (error) {
            console.log('Could not save to database:', error.message);
          }
        }
        
        aiResponse = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: response,
          timestamp: new Date()
        };
      } else {
        const casesData = await generateCaseResponse(inputMessage);
        
        // Save to database
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase.from('case_chat_history').insert({
            lawyer_id: user.id,
            query: inputMessage,
            response_cases: casesData,
          });
          if (error) {
            console.log('Could not save to database:', error.message);
          }
        }

        aiResponse = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: `Found ${casesData.length} relevant cases`,
          timestamp: new Date(),
          caseData: casesData
        };
      }

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error generating response:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    if (messages.length > 0) {
      const confirmNew = confirm('Start a new chat? Your current conversation will be cleared from view (history is saved).');
      if (!confirmNew) return;
    }
    setMessages([]);
    setInputMessage('');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-black">Legal AI Assistant</h1>
            <button
              onClick={handleNewChat}
              className="px-4 py-2 bg-white text-black border-2 border-black rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Chat
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-2 mt-4">
            <button
              onClick={() => setActiveTab('laws')}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'laws'
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Laws & Constitution
            </button>
            <button
              onClick={() => setActiveTab('cases')}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'cases'
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Related Case Finder
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6" style={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.length === 0 && (
              <div className="text-center text-gray-500 mt-20">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                <p className="text-lg font-medium">
                  {activeTab === 'laws' 
                    ? 'Ask me about Indian laws, IPC sections, or Constitutional articles'
                    : 'Describe your case to find relevant judgments and precedents'
                  }
                </p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-3xl rounded-lg p-4 ${
                    message.type === 'user'
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-black'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      
                      {/* Case Cards */}
                      {message.caseData && activeTab === 'cases' && (
                        <div className="mt-4 space-y-3">
                          {message.caseData.map((caseItem: any, idx: number) => (
                            <div key={idx} className="bg-white border-2 border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-bold text-black">{caseItem.title}</h4>
                                  <p className="text-sm text-gray-600 mt-1">
                                    {caseItem.court} • {caseItem.year} • {caseItem.citation}
                                  </p>
                                  <p className="text-sm text-gray-700 mt-2">{caseItem.summary}</p>
                                </div>
                                <div className="ml-4">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                    {caseItem.relevance}% Match
                                  </span>
                                </div>
                              </div>
                              <div className="flex space-x-2 mt-3">
                                <button className="px-3 py-1 bg-black text-white text-sm rounded hover:bg-gray-800">
                                  View Full Case
                                </button>
                                <button className="px-3 py-1 bg-white text-black border border-black text-sm rounded hover:bg-gray-50">
                                  Link to My Case
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    {message.type === 'ai' && (
                      <button
                        onClick={() => copyToClipboard(message.content)}
                        className="ml-2 p-1 hover:bg-gray-200 rounded"
                        title="Copy to clipboard"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    )}
                  </div>
                  <p className="text-xs mt-2 opacity-70">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t pt-4">
            <div className="flex space-x-2">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  activeTab === 'laws'
                    ? 'Ask about any law, section, or article...'
                    : 'Describe your case or enter keywords...'
                }
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-black resize-none text-black bg-white"
                style={{ color: '#000000' }}
                rows={2}
              />
              <button
                onClick={handleSendMessage}
                disabled={loading || !inputMessage.trim()}
                className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
