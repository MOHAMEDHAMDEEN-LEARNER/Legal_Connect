'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { supabase } from '@/lib/supabase';

// Case Outcome Prediction Types
interface PredictionResult {
  outcome: string;
  confidence: number;
  probabilities: {
    allowed: number;
    dismissed: number;
    partial: number;
  };
}

interface SuggestedLawyer {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  rating: number;
  cases_won: number;
  profile_image?: string;
}

export default function InsightsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  
  // Case Outcome Prediction State
  const [caseText, setCaseText] = useState('');
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [showPredictionForm, setShowPredictionForm] = useState(true);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [suggestedLawyers, setSuggestedLawyers] = useState<SuggestedLawyer[]>([]);
  const [loadingLawyers, setLoadingLawyers] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profile) {
        setUserName(profile.full_name || user.email?.split('@')[0] || 'User');
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  // Case Outcome Prediction Functions
  const handlePredictCase = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!caseText.trim()) {
      setPredictionError('Please enter case details');
      return;
    }

    setPredicting(true);
    setPredictionError(null);
    setPrediction(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ caseText })
      });

      const data = await response.json();

      if (data.success && data.prediction) {
        setPrediction(data.prediction);
        // Fetch suggested lawyers based on outcome
        fetchSuggestedLawyers(data.prediction.outcome);
      } else {
        setPredictionError(data.error || 'Prediction failed. Please ensure the Python API is running.');
      }

    } catch (err) {
      setPredictionError('Network error. Please ensure the Python API is running on localhost:5001');
      console.error('Error:', err);
    } finally {
      setPredicting(false);
    }
  };

  const fetchSuggestedLawyers = async (outcome: string) => {
    setLoadingLawyers(true);
    try {
      // Determine specialization based on outcome
      let specializations = ['Criminal Law', 'Civil Law', 'Corporate Law'];
      
      if (outcome.toLowerCase() === 'dismissed') {
        specializations = ['Criminal Defense', 'Constitutional Law', 'Criminal Law'];
      } else if (outcome.toLowerCase() === 'allowed') {
        specializations = ['Civil Rights', 'Personal Injury', 'Civil Law'];
      } else if (outcome.toLowerCase() === 'partial') {
        specializations = ['Mediation', 'Settlement Law', 'Civil Law'];
      }

      const { data, error } = await supabase
        .from('lawyer_profiles')
        .select('*')
        .or(specializations.map(s => `specialization.ilike.%${s}%`).join(','))
        .order('rating', { ascending: false })
        .limit(3);

      if (error) throw error;
      
      setSuggestedLawyers(data || []);
    } catch (error) {
      console.error('Error fetching lawyers:', error);
    } finally {
      setLoadingLawyers(false);
    }
  };

  const handleExampleCase = (exampleText: string) => {
    setCaseText(exampleText);
    setShowPredictionForm(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="client" />
        <div className="flex-1 ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
            <p className="text-gray-600">Loading insights...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="client" />
      
      <div className="flex-1 ml-64">
        <DashboardHeader userName={userName} />
        
        <main className="p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-black mb-2">Case Predictions & Insights</h1>
            <p className="text-gray-600">AI-powered case outcome prediction using machine learning</p>
          </div>

          {/* AI Case Outcome Predictor Section */}
          <div className="mb-8 bg-white rounded-lg border-2 border-black overflow-hidden">
            <div 
              className="p-6 bg-white border-b-2 border-black cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setShowPredictionForm(!showPredictionForm)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-black text-white p-2 rounded-lg">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-black">AI Case Outcome Predictor</h2>
                    <p className="text-sm text-gray-600">Predict legal case outcomes using machine learning</p>
                  </div>
                </div>
                <svg 
                  className={`w-6 h-6 text-gray-400 transition-transform ${showPredictionForm ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {showPredictionForm && (
              <div className="p-6 bg-gray-50">
                {/* Example Cases */}
                <div className="mb-6">
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    Quick Examples:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleExampleCase('confession CCTV forensic evidence 302 IPC murder guilty eyewitness')}
                      className="px-4 py-2 text-sm bg-white text-black border-2 border-black rounded-lg hover:bg-black hover:text-white transition-colors font-medium"
                    >
                      🔴 Dismissed Case
                    </button>
                    <button
                      onClick={() => handleExampleCase('acquitted insufficient evidence false accusation wrongful detention lack of evidence')}
                      className="px-4 py-2 text-sm bg-white text-black border-2 border-black rounded-lg hover:bg-black hover:text-white transition-colors font-medium"
                    >
                      🟢 Allowed Case
                    </button>
                    <button
                      onClick={() => handleExampleCase('compensation awarded alternative relief conditional approval remand')}
                      className="px-4 py-2 text-sm bg-white text-black border-2 border-black rounded-lg hover:bg-black hover:text-white transition-colors font-medium"
                    >
                      🟡 Partial Case
                    </button>
                  </div>
                </div>

                {/* Prediction Form */}
                <form onSubmit={handlePredictCase} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Case Details
                    </label>
                    <textarea
                      value={caseText}
                      onChange={(e) => setCaseText(e.target.value)}
                      placeholder="Enter case details including relevant IPC sections, evidence types, and keywords..."
                      rows={6}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black resize-none text-black"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={predicting || !caseText.trim()}
                    className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-colors ${
                      predicting || !caseText.trim()
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-black hover:bg-gray-800'
                    }`}
                  >
                    {predicting ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Analyzing Case...
                      </span>
                    ) : (
                      '🔮 Predict Outcome'
                    )}
                  </button>
                </form>

                {/* Error Message */}
                {predictionError && (
                  <div className="mt-6 p-4 bg-white border-2 border-black rounded-lg">
                    <div className="flex items-start space-x-3">
                      <svg className="w-5 h-5 text-black mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="font-semibold text-black">Error</p>
                        <p className="text-sm text-gray-700 mt-1">{predictionError}</p>
                        <p className="text-xs text-gray-600 mt-2">
                          Make sure the Flask API is running: <code className="bg-gray-100 px-2 py-1 rounded">cd model && python3 flask_api_prod.py</code>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Prediction Results - Black & White Theme */}
                {prediction && (
                  <div className="mt-6 space-y-6">
                    {/* Close Button */}
                    <div className="flex justify-end">
                      <button
                        onClick={() => {
                          setPrediction(null);
                          setCaseText('');
                        }}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                    {/* Main Prediction Card */}
                    <div className="bg-white rounded-lg border-2 border-gray-300 overflow-hidden">
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-black mb-4">Predicted Outcome:</h3>
                        
                        {/* Outcome Box */}
                        <div className="bg-gray-100 rounded-lg p-6 mb-6">
                          <div className="text-5xl font-bold text-black uppercase tracking-wide">
                            {prediction.outcome}
                          </div>
                        </div>

                        {/* Confidence Score */}
                        <div className="mb-6">
                          <p className="text-sm font-medium text-black mb-2">Confidence Score:</p>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-gray-200 rounded-full h-8">
                              <div
                                className="bg-gradient-to-r from-gray-800 to-black h-8 rounded-full transition-all duration-1000"
                                style={{ width: `${prediction.confidence * 100}%` }}
                              />
                            </div>
                            <span className="text-2xl font-bold text-black min-w-[80px] text-right">
                              {(prediction.confidence * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>

                        {/* Probability Breakdown */}
                        <div className="space-y-4">
                          <p className="text-sm font-medium text-black mb-3">Probability Breakdown:</p>
                          
                          {/* Allowed */}
                          <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-base font-bold text-black">ALLOWED</span>
                              <span className="text-xl font-bold text-black">
                                {(prediction.probabilities.allowed * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="bg-gray-200 rounded-full h-3">
                              <div
                                className="bg-black h-3 rounded-full transition-all duration-1000"
                                style={{ width: `${prediction.probabilities.allowed * 100}%` }}
                              />
                            </div>
                          </div>

                          {/* Dismissed */}
                          <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-base font-bold text-black">DISMISSED</span>
                              <span className="text-xl font-bold text-black">
                                {(prediction.probabilities.dismissed * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="bg-gray-200 rounded-full h-3">
                              <div
                                className="bg-black h-3 rounded-full transition-all duration-1000"
                                style={{ width: `${prediction.probabilities.dismissed * 100}%` }}
                              />
                            </div>
                          </div>

                          {/* Partial - Highlighted */}
                          <div className={`rounded-lg p-4 ${
                            prediction.outcome.toLowerCase() === 'partial' 
                              ? 'bg-gradient-to-r from-gray-800 to-black text-white border-2 border-black' 
                              : 'bg-white border-2 border-gray-300'
                          }`}>
                            <div className="flex justify-between items-center mb-2">
                              <div className="flex items-center gap-2">
                                {prediction.outcome.toLowerCase() === 'partial' && <span>⭐</span>}
                                <span className={`text-base font-bold ${
                                  prediction.outcome.toLowerCase() === 'partial' ? 'text-white' : 'text-black'
                                }`}>
                                  PARTIAL {prediction.outcome.toLowerCase() === 'partial' ? '(PREDICTED)' : ''}
                                </span>
                              </div>
                              <span className={`text-xl font-bold ${
                                prediction.outcome.toLowerCase() === 'partial' ? 'text-white' : 'text-black'
                              }`}>
                                {(prediction.probabilities.partial * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className={`rounded-full h-3 ${
                              prediction.outcome.toLowerCase() === 'partial' ? 'bg-white/30' : 'bg-gray-200'
                            }`}>
                              <div
                                className={`h-3 rounded-full transition-all duration-1000 ${
                                  prediction.outcome.toLowerCase() === 'partial' ? 'bg-white' : 'bg-black'
                                }`}
                                style={{ width: `${prediction.probabilities.partial * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Outcome Explanations */}
                    <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
                      <h3 className="text-sm font-bold text-gray-900 mb-3">📚 Understanding the Three Outcomes:</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="bg-white border border-gray-300 rounded p-3">
                          <p className="font-semibold text-black text-sm mb-1">✅ ALLOWED</p>
                          <p className="text-xs text-gray-600">The petition/appeal is granted in favor of the petitioner.</p>
                        </div>
                        <div className="bg-white border border-gray-300 rounded p-3">
                          <p className="font-semibold text-black text-sm mb-1">❌ DISMISSED</p>
                          <p className="text-xs text-gray-600">The petition/appeal is rejected and original decision stands.</p>
                        </div>
                        <div className="bg-white border border-gray-300 rounded p-3">
                          <p className="font-semibold text-black text-sm mb-1">⚖️ PARTIAL</p>
                          <p className="text-xs text-gray-600">Partially granted with modifications or conditions.</p>
                        </div>
                      </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="bg-white border-l-4 border-black p-4">
                      <p className="text-xs text-gray-600">
                        <strong className="text-black">Disclaimer:</strong> This is an AI prediction for informational purposes only. It should not be used as legal advice. Please consult with a qualified lawyer for proper legal guidance.
                      </p>
                    </div>
                  </div>
                )}

                {/* Suggested Lawyers Section */}
                {prediction && (
                  <div className="mt-8">
                    <h3 className="text-2xl font-bold text-black mb-4">Suggested Lawyers</h3>
                    <p className="text-gray-600 mb-6">Connect with top lawyers specializing in cases like yours</p>
                    
                    {loadingLawyers ? (
                      <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
                        <p className="mt-2 text-gray-600">Finding the best lawyers for your case...</p>
                      </div>
                    ) : suggestedLawyers.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {suggestedLawyers.map((lawyer) => (
                          <div key={lawyer.id} className="bg-white rounded-lg border-2 border-gray-300 p-6 hover:border-black transition-colors">
                            <div className="flex flex-col items-center text-center">
                              <div className="w-20 h-20 bg-gray-200 rounded-full mb-4 flex items-center justify-center">
                                {lawyer.profile_image ? (
                                  <img src={lawyer.profile_image} alt={lawyer.name} className="w-20 h-20 rounded-full object-cover" />
                                ) : (
                                  <span className="text-3xl font-bold text-gray-600">
                                    {lawyer.name.charAt(0)}
                                  </span>
                                )}
                              </div>
                              
                              <h4 className="text-lg font-bold text-black mb-1">{lawyer.name}</h4>
                              <p className="text-sm text-gray-600 mb-3">{lawyer.specialization}</p>
                              
                              <div className="w-full space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">Experience:</span>
                                  <span className="font-semibold text-black">{lawyer.experience} years</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">Rating:</span>
                                  <span className="font-semibold text-black">⭐ {lawyer.rating}/5.0</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">Cases Won:</span>
                                  <span className="font-semibold text-black">{lawyer.cases_won}</span>
                                </div>
                              </div>
                              
                              <div className="flex gap-2 w-full">
                                <button
                                  onClick={() => window.location.href = `/client/lawyers?id=${lawyer.id}`}
                                  className="flex-1 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
                                >
                                  View Profile
                                </button>
                                <button
                                  onClick={() => window.location.href = `/client/consultations?lawyer=${lawyer.id}`}
                                  className="flex-1 border-2 border-black text-black px-4 py-2 rounded-lg hover:bg-black hover:text-white transition-colors text-sm font-medium"
                                >
                                  Contact
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-gray-100 rounded-lg p-8 text-center">
                        <p className="text-gray-600">No lawyers found for this case type. Please try browsing all lawyers.</p>
                        <button
                          onClick={() => window.location.href = '/client/lawyers'}
                          className="mt-4 bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                        >
                          Browse All Lawyers
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* How It Works Section */}
          <div className="bg-white rounded-lg border-2 border-gray-300 overflow-hidden">
            <button
              onClick={() => setShowHowItWorks(!showHowItWorks)}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <span className="text-lg font-bold text-gray-900 flex items-center">
                <span className="mr-2">🤖</span> How the AI Predictor Works
              </span>
              <svg 
                className={`w-6 h-6 text-gray-600 transition-transform ${showHowItWorks ? 'rotate-180' : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showHowItWorks && (
              <div className="p-6 border-t-2 border-gray-300 bg-gray-50">
                <div className="space-y-4 text-sm text-gray-700">
                  <div className="border-l-4 border-black pl-4">
                    <p className="font-semibold text-black mb-1">🎯 Machine Learning Model</p>
                    <p>The AI model is trained on thousands of real Indian court cases to understand patterns in legal outcomes.</p>
                  </div>

                  <div className="border-l-4 border-gray-600 pl-4">
                    <p className="font-semibold text-black mb-1">🔍 Keyword Analysis</p>
                    <p>The system analyzes keywords related to evidence (CCTV, forensic, eyewitness), legal sections (IPC codes), and case circumstances.</p>
                  </div>

                  <div className="border-l-4 border-gray-400 pl-4">
                    <p className="font-semibold text-black mb-1">📊 Probability Calculation</p>
                    <p>Based on the analysis, the model calculates probabilities for three possible outcomes: Allowed, Dismissed, or Partial.</p>
                  </div>

                  <div className="bg-white border border-gray-300 rounded-lg p-4">
                    <p className="font-semibold text-black mb-2">💡 Tips for Better Predictions:</p>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      <li>Include relevant IPC sections (e.g., "302 IPC", "420 IPC")</li>
                      <li>Mention evidence types (CCTV, forensic, eyewitness, DNA)</li>
                      <li>Include outcome keywords (acquitted, guilty, convicted)</li>
                      <li>Describe case circumstances clearly</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
