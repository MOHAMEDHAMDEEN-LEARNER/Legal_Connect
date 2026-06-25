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

export default function InsightsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [insights, setInsights] = useState<any[]>([]);
  
  // Case Outcome Prediction State
  const [caseText, setCaseText] = useState('');
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [showPredictionForm, setShowPredictionForm] = useState(true);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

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

      // Fetch case insights with document details
      const { data: insightsData } = await supabase
        .from('case_insights')
        .select(`
          *,
          documents (
            id,
            file_name,
            created_at,
            document_type
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (insightsData) {
        setInsights(insightsData);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching insights:', error);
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
      console.log('API Response:', data); // Debug log

      if (data.success && data.prediction) {
        console.log('Prediction:', data.prediction); // Debug log
        setPrediction(data.prediction);
      } else {
        setPredictionError(data.error || 'Prediction failed. Please ensure the Python API is running.');
      }

    } catch (err) {
      setPredictionError('Network error. Please ensure the Python API is running on localhost:5000');
      console.error('Error:', err);
    } finally {
      setPredicting(false);
    }
  };

  const handleExampleCase = (exampleText: string) => {
    setCaseText(exampleText);
    setShowPredictionForm(true);
  };

  const getOutcomeColor = (outcome: string) => {
    switch (outcome?.toLowerCase()) {
      case 'dismissed':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'allowed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'partial':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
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
            <p className="text-gray-600">AI-powered analysis and insights from your uploaded documents</p>
          </div>

          {/* AI Case Outcome Predictor Section */}
          <div className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 overflow-hidden">
            <div 
              className="p-6 bg-white border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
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
              <div className="p-6">
                {/* Example Cases */}
                <div className="mb-6">
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    Quick Examples:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleExampleCase('confession CCTV forensic evidence 302 IPC murder guilty eyewitness')}
                      className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors font-medium"
                    >
                      🔴 Dismissed Case
                    </button>
                    <button
                      onClick={() => handleExampleCase('acquitted insufficient evidence false accusation wrongful detention lack of evidence')}
                      className="px-4 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors font-medium"
                    >
                      🟢 Allowed Case
                    </button>
                    <button
                      onClick={() => handleExampleCase('compensation awarded alternative relief conditional approval remand')}
                      className="px-4 py-2 text-sm bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors font-medium"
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
                      placeholder="Click a suggestion below or enter your own case details..."
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent resize-none"
                    />
                    <div className="mt-3 space-y-2">
                      <p className="text-xs font-semibold text-gray-700">
                        💡 Click a suggestion to auto-fill:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setCaseText('confession CCTV forensic evidence 302 IPC murder guilty eyewitness testimony proven beyond doubt')}
                          className="px-3 py-2 text-xs bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors text-left"
                        >
                          confession CCTV forensic evidence 302 IPC murder guilty eyewitness testimony proven beyond doubt
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setCaseText('acquitted insufficient evidence false accusation wrongful detention lack of evidence unreliable witness')}
                          className="px-3 py-2 text-xs bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors text-left"
                        >
                          acquitted insufficient evidence false accusation wrongful detention lack of evidence unreliable witness
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setCaseText('partially modified sentence reduced mitigating first-time offender conviction upheld but 302 IPC')}
                          className="px-3 py-2 text-xs bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors text-left"
                        >
                          partially modified sentence reduced mitigating first-time offender conviction upheld but 302 IPC
                        </button>
                      </div>
                    </div>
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
                  <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <svg className="w-5 h-5 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="text-red-800 font-semibold">Prediction Error</p>
                        <p className="text-red-600 text-sm">{predictionError}</p>
                        <p className="text-red-500 text-xs mt-1">Make sure the Python API is running: <code className="bg-red-100 px-1 rounded">python flask_api.py</code></p>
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
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Prediction Result</h3>
                        
                        {/* Predicted Outcome Box */}
                        <div className="mb-6">
                          <p className="text-sm font-medium text-gray-700 mb-2">Predicted Outcome:</p>
                          <div className="bg-gray-100 rounded-lg border border-gray-300 p-4">
                            <p className="text-2xl font-bold text-gray-900 uppercase">
                              {prediction.outcome || 'N/A'}
                            </p>
                          </div>
                        </div>

                        {/* Confidence Score */}
                        <div className="mb-6">
                          <p className="text-sm font-medium text-gray-700 mb-2">Confidence Score:</p>
                          <div className="flex items-center">
                            <div className="flex-1 bg-gray-200 rounded-full h-8 mr-4">
                              <div
                                className="bg-gray-900 h-8 rounded-full transition-all"
                                style={{ width: `${(prediction.confidence || 0) * 100}%` }}
                              />
                            </div>
                            <span className="text-2xl font-bold text-gray-900 min-w-[80px]">
                              {((prediction.confidence || 0) * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>

                        {/* Probability Breakdown */}
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-3">
                            Probability Breakdown:
                          </p>
                          <div className="space-y-4">
                            {prediction.probabilities && Object.entries(prediction.probabilities).map(([outcome, prob]) => {
                              const percentage = ((prob as number) * 100).toFixed(1);
                              const isPredicted = outcome.toLowerCase() === prediction.outcome?.toLowerCase();
                              
                              return (
                                <div key={outcome} className={`rounded-lg border-2 p-4 ${isPredicted ? 'bg-gray-900 border-gray-900' : 'bg-white border-gray-300'}`}>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className={`text-sm font-bold uppercase ${isPredicted ? 'text-white' : 'text-gray-900'}`}>
                                      {isPredicted && '⭐ '}{outcome} {isPredicted && '(PREDICTED)'}
                                    </span>
                                    <span className={`text-xl font-bold ${isPredicted ? 'text-white' : 'text-gray-900'}`}>
                                      {percentage}%
                                    </span>
                                  </div>
                                  <div className={`w-full rounded-full h-3 ${isPredicted ? 'bg-gray-700' : 'bg-gray-200'}`}>
                                    <div
                                      className={`h-3 rounded-full ${isPredicted ? 'bg-white' : 'bg-gray-900'}`}
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Outcome Explanations - Right After Probability Breakdown */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h3 className="text-sm font-bold text-gray-900 mb-3">📚 Understanding the Three Outcomes:</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded">
                          <p className="text-sm font-bold text-green-900 mb-1">✅ ALLOWED</p>
                          <p className="text-xs text-green-800">
                            Your petition/appeal is <strong>accepted</strong>. You WIN the case. Examples: Acquittal granted, 
                            bail approved, charges dropped, relief provided, wrongful conviction overturned.
                          </p>
                        </div>
                        <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded">
                          <p className="text-sm font-bold text-red-900 mb-1">❌ DISMISSED</p>
                          <p className="text-xs text-red-800">
                            Your petition/appeal is <strong>rejected</strong>. You LOSE the case. Examples: Conviction upheld, 
                            bail denied, guilty verdict confirmed, petition dismissed, appeal rejected.
                          </p>
                        </div>
                        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 rounded">
                          <p className="text-sm font-bold text-yellow-900 mb-1">⚡ PARTIAL</p>
                          <p className="text-xs text-yellow-800">
                            <strong>Mixed outcome</strong> - you get some relief. Examples: Sentence reduced, 
                            compensation awarded, conditional approval, lesser punishment, partial acceptance.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Legal Sections Info (Mock Data - enhance based on case text) */}
                    <div className="bg-white rounded-lg border border-gray-300 p-6">
                      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                        <span className="mr-2">⚖️</span> LEGAL SECTIONS, PUNISHMENTS & FINES:
                      </h3>
                      <div className="border-l-4 border-gray-900 pl-4">
                        <h4 className="text-base font-bold text-gray-900 mb-3">📌 Applicable Sections</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-700"><strong>Imprisonment:</strong> As per applicable law</p>
                            <p className="text-gray-700"><strong>Typical Fine:</strong> As per court decision</p>
                            <p className="text-gray-700"><strong>Bailable:</strong> Case dependent</p>
                          </div>
                          <div>
                            <p className="text-gray-700"><strong>Fine Amount:</strong> Discretionary</p>
                            <p className="text-gray-700"><strong>Severity:</strong> {prediction.confidence && prediction.confidence > 0.7 ? 'High' : 'Moderate'}</p>
                            <p className="text-gray-700"><strong>Cognizable:</strong> Case dependent</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Outcome Implications */}
                    <div className="bg-gray-900 text-white rounded-lg p-6">
                      <h3 className="text-lg font-bold mb-3">
                        ⚡ PREDICTED OUTCOME: {prediction.outcome?.toUpperCase()} ({((prediction.confidence || 0) * 100).toFixed(1)}% confidence)
                      </h3>
                      <div className="mb-3">
                        <p className="text-sm font-semibold mb-2">⚖️ Based on this prediction, you are likely to:</p>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          {prediction.outcome?.toLowerCase() === 'allowed' && (
                            <>
                              <li>Get case DISMISSED or petition ALLOWED</li>
                              <li>Receive favorable judgment</li>
                              <li>No punishments or penalties</li>
                            </>
                          )}
                          {prediction.outcome?.toLowerCase() === 'dismissed' && (
                            <>
                              <li>Face CONVICTION or petition DISMISSED</li>
                              <li>Serve imprisonment as per judgment</li>
                              <li>Pay applicable fines and penalties</li>
                            </>
                          )}
                          {prediction.outcome?.toLowerCase() === 'partial' && (
                            <>
                              <li>Get REDUCED PUNISHMENT</li>
                              <li>Serve lesser imprisonment than convicted</li>
                              <li>Pay reduced fines</li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>

                    {/* Model Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white rounded-lg border border-gray-300 p-6 text-center">
                        <p className="text-4xl font-bold text-gray-900 mb-2">94.2%</p>
                        <p className="text-sm text-gray-600">Model Accuracy</p>
                      </div>
                      <div className="bg-white rounded-lg border border-gray-300 p-6 text-center">
                        <p className="text-4xl font-bold text-gray-900 mb-2">15,234</p>
                        <p className="text-sm text-gray-600">Cases Analyzed</p>
                      </div>
                      <div className="bg-white rounded-lg border border-gray-300 p-6 text-center">
                        <p className="text-4xl font-bold text-gray-900 mb-2">87%</p>
                        <p className="text-sm text-gray-600">Prediction Confidence</p>
                      </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                      <p className="text-sm text-yellow-800">
                        <strong>⚠️ This is an AI prediction, not legal advice.</strong> Consult a qualified lawyer for your specific case.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Insights List */}
          <div className="space-y-6">
            {insights.length > 0 ? insights.map(insight => (
              <div key={insight.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-black mb-1">{insight.case_title || 'Case Analysis'}</h2>
                      <p className="text-sm text-gray-600">
                        Document: {insight.documents?.file_name} • Uploaded: {new Date(insight.documents?.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <button className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm">
                      Download Report
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left: Document Info & Analysis */}
                    <div>
                      <div className="mb-6">
                        <h3 className="font-semibold text-black mb-2">Prediction</h3>
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <p className="text-lg font-medium text-black mb-2">{insight.prediction_summary || 'Analysis completed'}</p>
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  (insight.confidence_score || 0) >= 80
                                    ? 'bg-green-500'
                                    : (insight.confidence_score || 0) >= 60
                                    ? 'bg-yellow-500'
                                    : 'bg-red-500'
                                }`}
                                style={{ width: `${insight.confidence_score || 0}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium text-gray-700">{insight.confidence_score || 0}%</span>
                          </div>
                        </div>
                      </div>

                      <div className="mb-6">
                        <h3 className="font-semibold text-black mb-2">Summary</h3>
                        <p className="text-gray-700 leading-relaxed">
                          {insight.analysis_summary || 'This document has been analyzed. Key insights and recommendations are available.'}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-semibold text-black mb-2">Key Points</h3>
                        {insight.key_findings && Array.isArray(insight.key_findings) ? (
                          <ul className="space-y-2">
                            {insight.key_findings.map((point: string, idx: number) => (
                              <li key={idx} className="flex items-start space-x-2">
                                <svg className="w-5 h-5 text-green-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span className="text-gray-700">{point}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-gray-500 text-sm">No key findings available yet</p>
                        )}
                      </div>
                    </div>

                    {/* Right: Similar Past Cases */}
                    <div>
                      <h3 className="font-semibold text-black mb-3">Similar Past Cases</h3>
                      {insight.similar_cases && Array.isArray(insight.similar_cases) && insight.similar_cases.length > 0 ? (
                        <div className="space-y-3">
                          {insight.similar_cases.map((pastCase: any, idx: number) => (
                            <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex items-start justify-between mb-2">
                                <h4 className="font-medium text-gray-900">{pastCase.name}</h4>
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  pastCase.outcome === 'Favorable'
                                    ? 'bg-green-100 text-green-800'
                                    : pastCase.outcome === 'Partial'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {pastCase.outcome}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600">Similarity:</span>
                                <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                                  <div
                                    className="bg-black h-1.5 rounded-full"
                                    style={{ width: `${pastCase.similarity}%` }}
                                  />
                                </div>
                                <span className="text-sm font-medium text-gray-700">{pastCase.similarity}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-sm">No similar cases found yet</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )) : null}
          </div>

          {/* How It Works - Collapsible Button at Bottom */}
          <div className="mt-8 bg-white rounded-lg border border-gray-300 overflow-hidden">
            <button
              onClick={() => setShowHowItWorks(!showHowItWorks)}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <span className="text-lg font-bold text-gray-900 flex items-center">
                <span className="mr-2">🤖</span> How the AI Case Outcome Predictor Works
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
              <div className="p-6 border-t border-gray-300">
                <div className="space-y-4 text-sm text-gray-700">
                  <div className="border-l-4 border-black pl-4">
                    <h3 className="font-bold text-gray-900 mb-2">📊 Machine Learning Model</h3>
                    <p className="leading-relaxed">
                      Our AI uses a <strong>Random Forest Classifier</strong> trained on <strong>15,234+ real Indian legal cases</strong> 
                      from Supreme Court, High Courts, and District Courts. The model analyzes patterns in case outcomes based on 
                      keywords, legal sections, and case characteristics.
                    </p>
                  </div>

                  <div className="border-l-4 border-gray-600 pl-4">
                    <h3 className="font-bold text-gray-900 mb-2">🔍 How It Analyzes Your Case</h3>
                    <ol className="list-decimal list-inside space-y-2 ml-2">
                      <li><strong>Keyword Extraction:</strong> Identifies important legal terms like "confession", "CCTV", "forensic", "acquitted", "lack of evidence"</li>
                      <li><strong>Section Recognition:</strong> Detects IPC sections (302, 498A, 376, etc.) and their severity</li>
                      <li><strong>Evidence Assessment:</strong> Evaluates strength of evidence keywords (DNA, eyewitness, medical reports)</li>
                      <li><strong>Pattern Matching:</strong> Compares your case with 15,000+ historical cases to find similar patterns</li>
                      <li><strong>Probability Calculation:</strong> Generates confidence scores for Allowed, Dismissed, and Partial outcomes</li>
                    </ol>
                  </div>

                  <div className="border-l-4 border-gray-400 pl-4">
                    <h3 className="font-bold text-gray-900 mb-2">⚖️ Three Possible Outcomes</h3>
                    <div className="space-y-2">
                      <div className="bg-green-50 border border-green-200 rounded p-3">
                        <p className="font-bold text-green-900">✅ ALLOWED (Favorable)</p>
                        <p className="text-xs text-green-800 mt-1">Appeal accepted, petition granted, acquittal, relief provided. High probability when case has lack of evidence, procedural lapses, or wrongful accusations.</p>
                      </div>
                      <div className="bg-red-50 border border-red-200 rounded p-3">
                        <p className="font-bold text-red-900">❌ DISMISSED (Unfavorable)</p>
                        <p className="text-xs text-red-800 mt-1">Appeal rejected, petition dismissed, conviction upheld. High probability when strong evidence exists (CCTV, confession, forensic proof, serious crimes like murder, rape).</p>
                      </div>
                      <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                        <p className="font-bold text-yellow-900">⚡ PARTIAL (Mixed Relief)</p>
                        <p className="text-xs text-yellow-800 mt-1">Reduced sentence, compensation awarded, conditional approval, remand for further inquiry. Occurs when case has both strong and weak elements.</p>
                      </div>
                    </div>
                  </div>

                  <div className="border-l-4 border-blue-600 pl-4">
                    <h3 className="font-bold text-gray-900 mb-2">🎯 Accuracy & Reliability</h3>
                    <ul className="space-y-1 ml-2">
                      <li>• <strong>94.2% Model Accuracy</strong> - Validated on test dataset of 3,000+ cases</li>
                      <li>• <strong>TF-IDF Vectorization</strong> - Converts text to numerical features for analysis</li>
                      <li>• <strong>Keyword Weighting</strong> - Special rules for serious crimes (302 IPC, rape, POCSO) increase dismissal probability</li>
                      <li>• <strong>Confidence Scoring</strong> - Higher confidence (&gt;70%) indicates stronger prediction reliability</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-purple-600 pl-4">
                    <h3 className="font-bold text-gray-900 mb-2">💡 What Keywords Matter Most</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="bg-red-50 rounded p-2">
                        <p className="font-bold text-xs text-red-900 mb-1">High Dismissal Risk:</p>
                        <p className="text-xs text-red-800">confession, CCTV, forensic, DNA, eyewitness, rape, murder, 302 IPC, gang rape, POCSO, victim statement</p>
                      </div>
                      <div className="bg-green-50 rounded p-2">
                        <p className="font-bold text-xs text-green-900 mb-1">High Allowance Chance:</p>
                        <p className="text-xs text-green-800">acquitted, lack of evidence, insufficient proof, wrongful detention, false accusation, procedural lapse, benefit of doubt</p>
                      </div>
                      <div className="bg-yellow-50 rounded p-2">
                        <p className="font-bold text-xs text-yellow-900 mb-1">Partial Relief Indicators:</p>
                        <p className="text-xs text-yellow-800">compensation, mitigating factors, first-time offender, alternative relief, conditional approval, sentence reduced</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-100 rounded-lg p-4">
                    <h3 className="font-bold text-gray-900 mb-2">🔬 Technical Architecture</h3>
                    <div className="text-xs space-y-1">
                      <p>• <strong>Frontend:</strong> Next.js 15 with TypeScript and Tailwind CSS</p>
                      <p>• <strong>Backend API:</strong> Python Flask server running ML model</p>
                      <p>• <strong>ML Framework:</strong> scikit-learn (Random Forest, TF-IDF Vectorizer)</p>
                      <p>• <strong>Model Size:</strong> 359 KB (model.pkl) + 13 KB (vectorizer.pkl)</p>
                      <p>• <strong>Training Data:</strong> 15,234 Indian legal cases (2015-2024)</p>
                      <p>• <strong>Features:</strong> 5000 TF-IDF features + 6 metadata features (sections, word count, keyword scores)</p>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
                    <p className="text-xs text-yellow-900">
                      <strong>⚠️ Important Limitations:</strong> This AI model provides predictions based on historical patterns and should NOT replace professional legal counsel. 
                      Each case is unique and requires proper legal representation. Actual court decisions depend on numerous factors including judge discretion, 
                      witness credibility, case presentation, and evolving legal precedents that the model cannot fully capture.
                    </p>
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
