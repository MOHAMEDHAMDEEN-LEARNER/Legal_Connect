'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function LawyerDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [lawyerProfile, setLawyerProfile] = useState<any>(null);
  const [stats, setStats] = useState({
    activeCases: 0,
    pendingRequests: 0,
    completedCases: 0,
    averageRating: 0
  });

  useEffect(() => {
    fetchLawyerData();
  }, []);

  const fetchLawyerData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      // Fetch lawyer profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      const { data: lawyerDetails } = await supabase
        .from('lawyer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      setLawyerProfile({ ...profile, ...lawyerDetails });

      // Fetch statistics
      const { data: cases } = await supabase
        .from('cases')
        .select('*')
        .eq('lawyer_id', user.id);

      const { data: requests } = await supabase
        .from('consultation_requests')
        .select('*')
        .eq('lawyer_id', user.id)
        .eq('status', 'pending');

      const { data: ratings } = await supabase
        .from('ratings')
        .select('rating')
        .eq('lawyer_id', user.id);

      const activeCases = cases?.filter(c => c.status === 'active').length || 0;
      const completedCases = cases?.filter(c => c.status === 'completed').length || 0;
      const avgRating = ratings && ratings.length > 0 
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
        : 0;

      setStats({
        activeCases,
        pendingRequests: requests?.length || 0,
        completedCases,
        averageRating: avgRating
      });

      setLoading(false);
    } catch (error) {
      console.error('Error fetching lawyer data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Panel */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-start justify-between">
            {/* Profile Section */}
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {lawyerProfile?.full_name?.charAt(0) || 'L'}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl font-bold text-black">
                    {lawyerProfile?.full_name || 'Lawyer'}
                  </h1>
                  {lawyerProfile?.verification_status === 'verified' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      ✓ Verified
                    </span>
                  )}
                </div>
                <p className="text-gray-600 mt-1">
                  {lawyerProfile?.specialization?.[0] || 'Legal Professional'}
                </p>
                <p className="text-sm text-gray-500">
                  {lawyerProfile?.years_of_experience || 0} years of experience
                </p>
              </div>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {stats.pendingRequests > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
                    {stats.pendingRequests}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Statistics Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white border-2 border-gray-200 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Active Cases</p>
              <p className="text-2xl font-bold text-black">{stats.activeCases}</p>
            </div>
            <div className="bg-white border-2 border-gray-200 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Pending Requests</p>
              <p className="text-2xl font-bold text-black">{stats.pendingRequests}</p>
            </div>
            <div className="bg-white border-2 border-gray-200 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Completed Cases</p>
              <p className="text-2xl font-bold text-black">{stats.completedCases}</p>
            </div>
            <div className="bg-white border-2 border-gray-200 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Average Rating</p>
              <p className="text-2xl font-bold text-black">{stats.averageRating.toFixed(1)} ⭐</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <button className="bg-black text-white p-4 rounded-lg hover:bg-gray-800 transition-colors text-left">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <div>
                  <div className="font-semibold">Add New Case</div>
                  <div className="text-sm opacity-90">Create a new case file</div>
                </div>
              </div>
            </button>
            <Link href="/lawyer/requests" className="bg-white border-2 border-black p-4 rounded-lg hover:bg-gray-50 transition-colors text-left block">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <div>
                  <div className="font-semibold text-black">View Requests</div>
                  <div className="text-sm text-gray-600">Check pending consultations</div>
                </div>
              </div>
            </Link>
            <Link href="/lawyer/profile" className="bg-white border-2 border-black p-4 rounded-lg hover:bg-gray-50 transition-colors text-left block">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <div>
                  <div className="font-semibold text-black">Edit Profile</div>
                  <div className="text-sm text-gray-600">Update your information</div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Assistant Card */}
          <Link href="/lawyer/ai-assistant" className="bg-black rounded-lg shadow-sm p-6 text-white hover:bg-gray-800 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold">Legal AI Assistant</h3>
                <p className="text-gray-300 text-sm mt-1">Ask about laws, cases, and get instant answers</p>
              </div>
            </div>
          </Link>

          {/* My Cases Card */}
          <Link href="/lawyer/cases" className="bg-white rounded-lg shadow-sm p-6 border-2 border-gray-200 hover:border-black transition-colors">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-black">My Cases</h3>
                <p className="text-gray-600 text-sm mt-1">Manage and track all client cases</p>
              </div>
            </div>
          </Link>

          {/* Legal Notice Analyzer */}
          <Link href="/lawyer/analyzer" className="bg-white rounded-lg shadow-sm p-6 border-2 border-gray-200 hover:border-black transition-colors">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-black">Document Analyzer</h3>
                <p className="text-gray-600 text-sm mt-1">AI-powered legal document analysis</p>
              </div>
            </div>
          </Link>

          {/* AI Case Insights */}
          <Link href="/lawyer/insights" className="bg-white rounded-lg shadow-sm p-6 border-2 border-gray-200 hover:border-black transition-colors">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-black">AI Insights</h3>
                <p className="text-gray-600 text-sm mt-1">Data-driven case predictions and strategy</p>
              </div>
            </div>
          </Link>

          {/* Client Requests */}
          <Link href="/lawyer/requests" className="bg-white rounded-lg shadow-sm p-6 border-2 border-gray-200 hover:border-black transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-black">Client Requests</h3>
                  <p className="text-gray-600 text-sm mt-1">Manage consultation requests</p>
                </div>
              </div>
              {stats.pendingRequests > 0 && (
                <span className="inline-flex items-center justify-center w-8 h-8 text-sm font-bold text-white bg-red-500 rounded-full">
                  {stats.pendingRequests}
                </span>
              )}
            </div>
          </Link>

          {/* Ratings & Feedback */}
          <Link href="/lawyer/feedback" className="bg-white rounded-lg shadow-sm p-6 border-2 border-gray-200 hover:border-black transition-colors">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-black">Ratings & Feedback</h3>
                <p className="text-gray-600 text-sm mt-1">View client reviews and ratings</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
