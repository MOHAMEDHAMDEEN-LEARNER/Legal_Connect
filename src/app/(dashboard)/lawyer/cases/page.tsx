'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

type TabType = 'active' | 'pending' | 'completed';

interface Case {
  id: string;
  case_id: string;
  client_id: string;
  title: string;
  description: string;
  status: string;
  case_type: string;
  created_at: string;
  updated_at: string;
  client?: {
    full_name: string;
    email: string;
  };
}

export default function MyCasesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchCases();
  }, [activeTab]);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      let query = supabase
        .from('cases')
        .select(`
          *,
          client:profiles!cases_client_id_fkey(full_name, email)
        `)
        .eq('lawyer_id', user.id);

      // Filter by status based on active tab
      if (activeTab === 'active') {
        query = query.eq('status', 'active');
      } else if (activeTab === 'pending') {
        query = query.eq('status', 'pending');
      } else if (activeTab === 'completed') {
        query = query.eq('status', 'completed');
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setCases(data || []);
    } catch (error) {
      console.error('Error fetching cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (caseId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('cases')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', caseId);

      if (error) throw error;
      
      fetchCases();
      setShowModal(false);
    } catch (error) {
      console.error('Error updating case status:', error);
      alert('Failed to update case status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-white p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black mb-2">My Cases</h1>
        <p className="text-gray-600">Manage and track all client cases</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-4 px-2 font-medium transition-colors relative ${
              activeTab === 'active'
                ? 'text-black'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Active Cases
            {activeTab === 'active' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-4 px-2 font-medium transition-colors relative ${
              activeTab === 'pending'
                ? 'text-black'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Pending Cases
            {activeTab === 'pending' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`pb-4 px-2 font-medium transition-colors relative ${
              activeTab === 'completed'
                ? 'text-black'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Completed Cases
            {activeTab === 'completed' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
            )}
          </button>
        </div>
      </div>

      {/* Cases Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">Loading cases...</div>
        </div>
      ) : cases.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No {activeTab} cases</h3>
          <p className="text-gray-500">No cases found in this category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cases.map((caseItem) => (
            <div
              key={caseItem.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              {/* Case Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-black mb-1">
                    {caseItem.title}
                  </h3>
                  <p className="text-sm text-gray-500">ID: {caseItem.case_id}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(caseItem.status)}`}>
                  {caseItem.status.charAt(0).toUpperCase() + caseItem.status.slice(1)}
                </span>
              </div>

              {/* Client Info */}
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium text-black">Client:</span>{' '}
                  {caseItem.client?.full_name || 'Unknown'}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium text-black">Type:</span>{' '}
                  {caseItem.case_type}
                </p>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-700 mb-4 line-clamp-2">
                {caseItem.description}
              </p>

              {/* Date */}
              <p className="text-xs text-gray-500 mb-4">
                Created: {formatDate(caseItem.created_at)}
              </p>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelectedCase(caseItem);
                    setShowModal(true);
                  }}
                  className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                  View Details
                </button>
                {activeTab !== 'completed' && (
                  <button
                    onClick={() => handleStatusUpdate(caseItem.id, activeTab === 'pending' ? 'active' : 'completed')}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-black"
                  >
                    {activeTab === 'pending' ? 'Activate' : 'Complete'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Case Details Modal */}
      {showModal && selectedCase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-black mb-2">
                    {selectedCase.title}
                  </h2>
                  <p className="text-sm text-gray-500">Case ID: {selectedCase.case_id}</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Case Details */}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-black">Status</label>
                  <div className="mt-1">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedCase.status)}`}>
                      {selectedCase.status.charAt(0).toUpperCase() + selectedCase.status.slice(1)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-black">Client Name</label>
                  <p className="mt-1 text-gray-700">{selectedCase.client?.full_name || 'Unknown'}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-black">Client Email</label>
                  <p className="mt-1 text-gray-700">{selectedCase.client?.email || 'N/A'}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-black">Case Type</label>
                  <p className="mt-1 text-gray-700">{selectedCase.case_type}</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-black">Description</label>
                  <p className="mt-1 text-gray-700">{selectedCase.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-black">Created</label>
                    <p className="mt-1 text-gray-700">{formatDate(selectedCase.created_at)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-black">Last Updated</label>
                    <p className="mt-1 text-gray-700">{formatDate(selectedCase.updated_at)}</p>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-black"
                >
                  Close
                </button>
                {selectedCase.status !== 'completed' && (
                  <button
                    onClick={() => {
                      const newStatus = selectedCase.status === 'pending' ? 'active' : 'completed';
                      handleStatusUpdate(selectedCase.id, newStatus);
                    }}
                    className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
                  >
                    Mark as {selectedCase.status === 'pending' ? 'Active' : 'Completed'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
