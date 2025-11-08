import { useState, useEffect } from 'react';
import { supabase, FeedbackWithDetails } from '../lib/supabase';
import { MessageSquare, TrendingUp, TrendingDown, Minus, AlertCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';

export function AdminDashboard() {
  const [feedbacks, setFeedbacks] = useState<FeedbackWithDetails[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackWithDetails | null>(null);
  const [response, setResponse] = useState('');

  useEffect(() => {
    loadFeedback();
    const channel = supabase
      .channel('feedback-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'feedback' }, () => {
        loadFeedback();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadFeedback = async () => {
    const { data } = await supabase
      .from('feedback')
      .select(`
        *,
        feedback_categories (*),
        departments (*)
      `)
      .order('created_at', { ascending: false });

    if (data) setFeedbacks(data as FeedbackWithDetails[]);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase
      .from('feedback')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    loadFeedback();
  };

  const submitResponse = async () => {
    if (!selectedFeedback || !response.trim()) return;

    await supabase
      .from('feedback')
      .update({
        admin_response: response,
        responded_at: new Date().toISOString(),
        status: 'resolved',
        updated_at: new Date().toISOString()
      })
      .eq('id', selectedFeedback.id);

    setResponse('');
    setSelectedFeedback(null);
    loadFeedback();
  };

  const filteredFeedbacks = feedbacks.filter(f => {
    if (filter === 'all') return true;
    if (filter === 'sentiment') return f.sentiment;
    return f[filter as keyof FeedbackWithDetails] === filter.split(':')[1];
  });

  const stats = {
    total: feedbacks.length,
    pending: feedbacks.filter(f => f.status === 'pending').length,
    positive: feedbacks.filter(f => f.sentiment === 'positive').length,
    negative: feedbacks.filter(f => f.sentiment === 'negative').length,
    urgent: feedbacks.filter(f => f.priority === 'urgent').length,
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <TrendingUp className="text-green-600" size={20} />;
      case 'negative': return <TrendingDown className="text-red-600" size={20} />;
      default: return <Minus className="text-gray-600" size={20} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-green-100 text-green-800 border-green-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="text-yellow-600" size={18} />;
      case 'in_progress': return <AlertCircle className="text-blue-600" size={18} />;
      case 'resolved': return <CheckCircle2 className="text-green-600" size={18} />;
      case 'closed': return <XCircle className="text-gray-600" size={18} />;
      default: return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h2>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
            <div className="flex items-center gap-2 mb-1">
              <MessageSquare size={20} className="text-blue-600" />
              <p className="text-sm text-gray-600">Total</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-yellow-500">
            <div className="flex items-center gap-2 mb-1">
              <Clock size={20} className="text-yellow-600" />
              <p className="text-sm text-gray-600">Pending</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-500">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp size={20} className="text-green-600" />
              <p className="text-sm text-gray-600">Positive</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.positive}</p>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-red-500">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown size={20} className="text-red-600" />
              <p className="text-sm text-gray-600">Negative</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.negative}</p>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-red-600">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle size={20} className="text-red-700" />
              <p className="text-sm text-gray-600">Urgent</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.urgent}</p>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('status:pending')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'status:pending' ? 'bg-yellow-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('priority:urgent')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'priority:urgent' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Urgent
          </button>
          <button
            onClick={() => setFilter('sentiment:negative')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'sentiment:negative' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Negative
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredFeedbacks.map(feedback => (
          <div key={feedback.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{feedback.subject}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(feedback.priority)}`}>
                    {feedback.priority.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  <span className="font-medium">{feedback.parent_name}</span>
                  <span>•</span>
                  <span>Student: {feedback.student_name}</span>
                  <span>•</span>
                  <span>{feedback.feedback_categories?.name}</span>
                  <span>•</span>
                  <span>{new Date(feedback.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {getSentimentIcon(feedback.sentiment)}
                {getStatusIcon(feedback.status)}
              </div>
            </div>

            <p className="text-gray-700 mb-4 leading-relaxed">{feedback.message}</p>

            {feedback.departments && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Routed to:</span> {feedback.departments.name}
                </p>
              </div>
            )}

            {feedback.admin_response && (
              <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm font-medium text-green-800 mb-2">Admin Response:</p>
                <p className="text-green-900">{feedback.admin_response}</p>
                <p className="text-xs text-green-700 mt-2">
                  Responded on {new Date(feedback.responded_at!).toLocaleString()}
                </p>
              </div>
            )}

            <div className="flex gap-2">
              {feedback.status === 'pending' && (
                <button
                  onClick={() => updateStatus(feedback.id, 'in_progress')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Start Processing
                </button>
              )}
              {!feedback.admin_response && (
                <button
                  onClick={() => setSelectedFeedback(feedback)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                >
                  Respond
                </button>
              )}
              {feedback.status === 'resolved' && (
                <button
                  onClick={() => updateStatus(feedback.id, 'closed')}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Respond to Feedback</h3>
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <p className="font-medium text-gray-900 mb-1">{selectedFeedback.subject}</p>
              <p className="text-sm text-gray-600 mb-2">From: {selectedFeedback.parent_name}</p>
              <p className="text-gray-700">{selectedFeedback.message}</p>
            </div>
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              rows={6}
              placeholder="Type your response here..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-4"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setSelectedFeedback(null);
                  setResponse('');
                }}
                className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={submitResponse}
                disabled={!response.trim()}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors font-medium"
              >
                Send Response
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
