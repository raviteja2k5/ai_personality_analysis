'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useParams } from 'next/navigation';
import { Send, Loader2, User, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function AnalysisPage() {
  const params = useParams();
  const documentId = params.id as string;
  const queryClient = useQueryClient();
  const [question, setQuestion] = useState('');

  const { data: document, isLoading: docLoading } = useQuery({
    queryKey: ['document', documentId],
    queryFn: async () => {
      const res = await api.get(`/documents/${documentId}`);
      return res.data;
    },
  });

  const { data: analyses, isLoading: analysesLoading } = useQuery({
    queryKey: ['analyses', documentId],
    queryFn: async () => {
      const res = await api.get(`/analysis?documentId=${documentId}`);
      return res.data;
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (q: string) => {
      const res = await api.post('/analysis', { documentId, question: q });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analyses', documentId] });
      setQuestion('');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    analyzeMutation.mutate(question);
  };

  if (docLoading || analysesLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>;
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-4xl flex-col">
      <div className="mb-6 border-b border-neutral-800 pb-4">
        <h1 className="text-2xl font-bold text-white">Analysis: {document?.filename}</h1>
        <p className="text-sm text-neutral-400">Ask questions to analyze the personality traits based on this document.</p>
      </div>

      <div className="flex-1 overflow-y-auto pr-4 space-y-6">
        {analyses?.length === 0 && (
          <div className="flex h-full items-center justify-center text-neutral-500">
            No analysis yet. Send a question below to start.
          </div>
        )}
        
        {/* Render bottom-up (newest at bottom, assuming API returns newest first, we reverse it) */}
        {[...(analyses || [])].reverse().map((analysis: any) => (
          <div key={analysis._id} className="space-y-4">
            {/* User Question */}
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-tr-none bg-blue-600 px-5 py-3 text-white">
                <p>{analysis.question}</p>
              </div>
            </div>
            
            {/* AI Response */}
            <div className="flex justify-start">
              <div className="max-w-[90%] rounded-2xl rounded-tl-none bg-neutral-800 px-6 py-4 text-neutral-200">
                <div className="prose prose-invert max-w-none">
                  <ReactMarkdown>{analysis.result}</ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        ))}
        {analyzeMutation.isPending && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl rounded-tl-none bg-neutral-800 px-6 py-4">
              <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            className="flex-1 rounded-xl border border-neutral-700 bg-neutral-800 p-4 text-white placeholder-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="E.g., Analyze the personality traits of the author..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={analyzeMutation.isPending}
          />
          <button
            type="submit"
            disabled={analyzeMutation.isPending || !question.trim()}
            className="flex items-center justify-center rounded-xl bg-blue-600 px-6 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
