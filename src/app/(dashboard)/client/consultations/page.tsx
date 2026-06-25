'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { supabase } from '@/lib/supabase';

export default function ConsultationsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState<any>(null);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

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

      setUserId(user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profile) {
        setUserName(profile.full_name || user.email?.split('@')[0] || 'User');
      }

      // Fetch consultations with lawyer details
      const { data: consultData } = await supabase
        .from('consultation_requests')
        .select(`
          *,
          lawyer:profiles!consultation_requests_lawyer_id_fkey (
            id,
            full_name,
            email
          )
        `)
        .eq('client_id', user.id)
        .order('created_at', { ascending: false });

      if (consultData) {
        setConsultations(consultData);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching consultations:', error);
      setLoading(false);
    }
  };

  const filteredConsultations = activeTab === 'all' 
    ? consultations 
    : consultations.filter(c => c.status === activeTab);

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      completed: 'bg-gray-100 text-gray-800',
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const openMessageModal = (consultation: any) => {
    setSelectedConsultation(consultation);
    setShowMessageModal(true);
  };

  const handleSendMessage = async () => {
    if (!userId || !selectedConsultation || !newMessage.trim()) return;

    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          sender_id: userId,
          receiver_id: selectedConsultation.lawyer_id,
          consultation_id: selectedConsultation.id,
          message: newMessage,
        });

      if (error) throw error;

      alert('Message sent successfully!');
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="client" />
        <div className="flex-1 ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
            <p className="text-gray-600">Loading consultations...</p>
          </div>
        </div>
      </div>
    );
  }  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="client" />
      
      <div className="flex-1 ml-64">
        <DashboardHeader userName={userName} />
        
        <main className="p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-black mb-2">Consultation Requests</h1>
            <p className="text-gray-600">Manage all your consultation requests and communications</p>
          </div>

          {/* Tabs */}
          <section className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8">
                {[
                  { key: 'all', label: 'All Requests' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'accepted', label: 'Accepted' },
                  { key: 'completed', label: 'Completed' },
                  { key: 'rejected', label: 'Rejected' },
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.key
                        ? 'border-black text-black'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </section>

          {/* Consultations Table */}
          <section>
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Lawyer Name</th>
                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Case Type</th>
                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Request Date</th>
                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Preferred Date</th>
                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredConsultations.length > 0 ? filteredConsultations.map(consultation => (
                    <tr key={consultation.id} className="hover:bg-gray-50">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center font-semibold text-sm">
                            {(consultation.lawyer?.full_name || 'L').charAt(0)}
                          </div>
                          <span className="font-medium text-gray-900">{consultation.lawyer?.full_name || 'Lawyer'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-gray-600">{consultation.case_type}</td>
                      <td className="py-4 px-6 text-gray-600">{new Date(consultation.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td className="py-4 px-6 text-gray-600">{consultation.preferred_date ? new Date(consultation.preferred_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadge(consultation.status)}`}>
                          {consultation.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openMessageModal(consultation)}
                            className="text-black hover:underline text-sm font-medium"
                          >
                            View Details
                          </button>
                          {consultation.status === 'accepted' && (
                            <button className="text-black hover:underline text-sm font-medium">
                              Message
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-500">
                        No consultations found. <a href="/client/lawyers" className="text-black hover:underline">Find a lawyer</a>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Message Modal */}
          {showMessageModal && selectedConsultation && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-black">Consultation Details</h3>
                    <p className="text-gray-600">{selectedConsultation.lawyerName}</p>
                  </div>
                  <button
                    onClick={() => setShowMessageModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Case Type</p>
                        <p className="font-medium text-black">{selectedConsultation.case_type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadge(selectedConsultation.status)}`}>
                          {selectedConsultation.status}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Request Date</p>
                        <p className="font-medium text-black">{new Date(selectedConsultation.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Preferred Date</p>
                        <p className="font-medium text-black">{selectedConsultation.preferred_date ? new Date(selectedConsultation.preferred_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                    <div>
                      <h4 className="font-semibold text-black mb-2">Your Message</h4>
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <p className="text-gray-900">{selectedConsultation.message}</p>
                      </div>
                    </div>

                    {selectedConsultation.lawyer_response && (
                      <div>
                        <h4 className="font-semibold text-black mb-2">Lawyer&apos;s Response</h4>
                        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                          <p className="text-gray-900">{selectedConsultation.lawyer_response}</p>
                        </div>
                      </div>
                    )}

                    {selectedConsultation.status === 'accepted' && (
                      <div className="pt-4 border-t border-gray-200">
                        <h4 className="font-semibold text-black mb-3">Send a Message</h4>
                        <textarea
                          rows={3}
                          placeholder="Type your message..."
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black mb-3"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                        />
                        <button 
                          onClick={handleSendMessage}
                          className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition-colors"
                        >
                          Send Message
                        </button>
                      </div>
                    )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
