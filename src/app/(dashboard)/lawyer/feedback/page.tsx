'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Feedback {
  id: string;
  client_id: string;
  case_id: string;
  rating: number;
  comment: string;
  lawyer_reply: string | null;
  created_at: string;
  replied_at: string | null;
  client?: {
    full_name: string;
    email: string;
  };
  case?: {
    case_id: string;
    title: string;
  };
}

export default function RatingsFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      const { data, error } = await supabase
        .from('lawyer_feedback')
        .select(`
          *,
          client:profiles!lawyer_feedback_client_id_fkey(full_name, email),
          case:cases(case_id, title)
        `)
        .eq('lawyer_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        // Table might not exist yet, just set empty array
        console.log('Feedback table not ready:', error.message);
        setFeedbacks([]);
        return;
      }
      
      setFeedbacks(data || []);
      
      // Calculate average rating
      if (data && data.length > 0) {
        const avg = data.reduce((sum, fb) => sum + fb.rating, 0) / data.length;
        setAverageRating(avg);
      }
    } catch (error) {
      console.log('Error fetching feedbacks:', error);
      setFeedbacks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (feedbackId: string) => {
    if (!replyText.trim()) return;

    try {
      const { error } = await supabase
        .from('lawyer_feedback')
        .update({
          lawyer_reply: replyText,
          replied_at: new Date().toISOString(),
        })
        .eq('id', feedbackId);

      if (error) throw error;

      alert('Reply sent successfully!');
      setReplyingTo(null);
      setReplyText('');
      fetchFeedbacks();
    } catch (error) {
      console.error('Error sending reply:', error);
      alert('Failed to send reply');
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-5 h-5 ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black mb-2">Ratings & Feedback</h1>
        <p className="text-gray-600">View client reviews and ratings</p>
      </div>

      {/* Average Rating Card */}
      <div className="mb-8 bg-gradient-to-r from-purple-50 to-blue-50 border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-black mb-2">Average Rating</h3>
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold text-black">{averageRating.toFixed(1)}</span>
              {renderStars(Math.round(averageRating))}
              <span className="text-gray-600">({feedbacks.length} reviews)</span>
            </div>
          </div>
          <div className="text-6xl">⭐</div>
        </div>
      </div>

      {/* Feedbacks List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">Loading feedbacks...</div>
        </div>
      ) : feedbacks.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No reviews yet</h3>
          <p className="text-gray-500">Client reviews will appear here</p>
        </div>
      ) : (
        <div className="space-y-6">
          {feedbacks.map((feedback) => (
            <div
              key={feedback.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-black mb-1">
                    {feedback.client?.full_name || 'Anonymous'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Case: {feedback.case?.case_id || 'N/A'} - {feedback.case?.title || 'Unknown'}
                  </p>
                </div>
                <div className="text-right">
                  {renderStars(feedback.rating)}
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(feedback.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Comment */}
              <div className="mb-4">
                <p className="text-gray-700">{feedback.comment}</p>
              </div>

              {/* Reply Section */}
              {feedback.lawyer_reply ? (
                <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-black">
                  <p className="text-sm font-semibold text-black mb-1">Your Reply</p>
                  <p className="text-gray-700 text-sm">{feedback.lawyer_reply}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Replied on {new Date(feedback.replied_at!).toLocaleDateString()}
                  </p>
                </div>
              ) : replyingTo === feedback.id ? (
                <div className="bg-gray-50 rounded-lg p-4">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your reply..."
                    className="w-full p-3 border border-gray-300 rounded-lg mb-3 text-black"
                    rows={3}
                    style={{ color: '#000000' }}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReply(feedback.id)}
                      className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
                    >
                      Send Reply
                    </button>
                    <button
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyText('');
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-black"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setReplyingTo(feedback.id)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-black"
                >
                  Reply
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
