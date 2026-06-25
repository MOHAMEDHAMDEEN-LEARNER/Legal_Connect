'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Document {
  id: string;
  document_name: string;
  document_url: string;
  analysis_status: 'pending' | 'analyzing' | 'completed' | 'failed';
  extracted_data: any;
  inconsistencies: any[];
  summary: string;
  created_at: string;
  analyzed_at: string;
}

export default function DocumentAnalyzerPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      const { data, error } = await supabase
        .from('legal_notices')
        .select('*')
        .eq('lawyer_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.log('Legal notices table not ready:', error.message);
        setDocuments([]);
        return;
      }
      setDocuments(data || []);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Upload file to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);

      // Save document record
      const { error: insertError } = await supabase
        .from('legal_notices')
        .insert({
          lawyer_id: user.id,
          document_name: file.name,
          document_url: publicUrl,
          analysis_status: 'pending',
        });

      if (insertError) throw insertError;

      fetchDocuments();
      alert('Document uploaded successfully!');
    } catch (error) {
      console.error('Error uploading document:', error);
      alert('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (docId: string) => {
    try {
      // Update status to analyzing
      await supabase
        .from('legal_notices')
        .update({ analysis_status: 'analyzing' })
        .eq('id', docId);

      // Simulate AI analysis
      setTimeout(async () => {
        const mockAnalysis = {
          parties: ['Party A', 'Party B'],
          sections: ['Section 1', 'Section 2', 'Section 3'],
          claim_type: 'Contract Dispute',
          date: new Date().toISOString(),
        };

        const mockInconsistencies = [
          { section: 'Clause 5', issue: 'Contradictory terms found', severity: 'high' },
          { section: 'Clause 12', issue: 'Missing signature', severity: 'medium' },
        ];

        const mockSummary = 'This legal notice pertains to a contract dispute between two parties. Key issues identified include contradictory terms and missing signatures. Recommended actions: Review clauses 5 and 12, obtain missing signatures, and clarify contradictory terms.';

        await supabase
          .from('legal_notices')
          .update({
            analysis_status: 'completed',
            extracted_data: mockAnalysis,
            inconsistencies: mockInconsistencies,
            summary: mockSummary,
            analyzed_at: new Date().toISOString(),
          })
          .eq('id', docId);

        fetchDocuments();
      }, 3000);

      fetchDocuments();
    } catch (error) {
      console.error('Error analyzing document:', error);
      alert('Failed to analyze document');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'analyzing':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="min-h-screen bg-white p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black mb-2">Legal Document Analyzer</h1>
        <p className="text-gray-600">AI-powered legal document analysis</p>
      </div>

      {/* Upload Section */}
      <div className="mb-8 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8">
        <div className="text-center">
          <svg className="w-12 h-12 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <h3 className="text-lg font-semibold text-black mb-2">Upload Legal Document</h3>
          <p className="text-gray-600 mb-4">Upload legal notices or judgments for AI analysis</p>
          <label className="inline-block">
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
            <span className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors cursor-pointer inline-block font-medium">
              {uploading ? 'Uploading...' : 'Choose File'}
            </span>
          </label>
        </div>
      </div>

      {/* Documents List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">Loading documents...</div>
        </div>
      ) : documents.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No documents yet</h3>
          <p className="text-gray-500">Upload a legal document to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-black">{doc.document_name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.analysis_status)}`}>
                      {doc.analysis_status.charAt(0).toUpperCase() + doc.analysis_status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">
                    Uploaded: {new Date(doc.created_at).toLocaleDateString()}
                  </p>

                  {doc.analysis_status === 'completed' && doc.summary && (
                    <div className="mt-4 space-y-4">
                      <div>
                        <h4 className="font-semibold text-black mb-2">Summary</h4>
                        <p className="text-gray-700 text-sm">{doc.summary}</p>
                      </div>

                      {doc.inconsistencies && doc.inconsistencies.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-black mb-2">Inconsistencies Found</h4>
                          <div className="space-y-2">
                            {doc.inconsistencies.map((issue: any, idx: number) => (
                              <div key={idx} className="bg-red-50 border border-red-200 rounded p-3">
                                <p className="text-sm font-medium text-red-900">{issue.section}</p>
                                <p className="text-sm text-red-700">{issue.issue}</p>
                                <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs ${
                                  issue.severity === 'high' ? 'bg-red-200 text-red-900' : 'bg-yellow-200 text-yellow-900'
                                }`}>
                                  {issue.severity} priority
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {doc.extracted_data && (
                        <div>
                          <h4 className="font-semibold text-black mb-2">Extracted Information</h4>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Parties:</span>
                              <p className="text-black">{doc.extracted_data.parties?.join(', ')}</p>
                            </div>
                            <div>
                              <span className="text-gray-600">Claim Type:</span>
                              <p className="text-black">{doc.extracted_data.claim_type}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="ml-4">
                  {doc.analysis_status === 'pending' && (
                    <button
                      onClick={() => handleAnalyze(doc.id)}
                      className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
                    >
                      Analyze
                    </button>
                  )}
                  {doc.analysis_status === 'completed' && (
                    <button
                      onClick={() => setSelectedDoc(doc)}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-black"
                    >
                      View Full Report
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
