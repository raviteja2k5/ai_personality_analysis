'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import Link from 'next/link';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [uploadError, setUploadError] = useState('');

  const { data: documents, isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: async () => {
      const res = await api.get('/documents');
      return res.data;
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      setUploadError('');
    },
    onError: (err: any) => {
      setUploadError(err.response?.data?.message || 'Upload failed');
    },
  });

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      uploadMutation.mutate(acceptedFiles[0]);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
  });

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 text-3xl font-bold text-white">My Documents</h1>

      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`mb-8 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-colors ${
          isDragActive ? 'border-blue-500 bg-blue-500/10' : 'border-neutral-700 bg-neutral-900 hover:border-neutral-500'
        }`}
      >
        <input {...getInputProps()} />
        {uploadMutation.isPending ? (
          <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
        ) : (
          <UploadCloud className="mb-4 h-10 w-10 text-neutral-400" />
        )}
        <p className="text-lg font-medium text-neutral-300">
          {isDragActive ? 'Drop the file here' : 'Drag & drop a PDF or TXT file here'}
        </p>
        <p className="mt-2 text-sm text-neutral-500">or click to select a file</p>
      </div>

      {uploadError && <p className="mb-6 text-red-500">{uploadError}</p>}

      {/* Documents List */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900 shadow">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-white">Recent Uploads</h2>
        </div>
        <div className="divide-y divide-neutral-800 border-t border-neutral-800">
          {isLoading && <p className="p-6 text-neutral-400">Loading documents...</p>}
          {!isLoading && documents?.length === 0 && (
            <p className="p-6 text-neutral-400">No documents uploaded yet.</p>
          )}
          {documents?.map((doc: any) => (
            <div key={doc._id} className="flex items-center justify-between p-6 transition hover:bg-neutral-800/50">
              <div className="flex items-center space-x-4">
                <div className="rounded-lg bg-blue-500/10 p-3 text-blue-500">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-medium text-white">{doc.filename}</p>
                  <div className="flex items-center space-x-2 text-sm text-neutral-400">
                    <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        doc.status === 'completed'
                          ? 'bg-green-500/10 text-green-500'
                          : doc.status === 'failed'
                          ? 'bg-red-500/10 text-red-500'
                          : 'bg-yellow-500/10 text-yellow-500'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </div>
                </div>
              </div>
              <Link
                href={`/dashboard/analysis/${doc._id}`}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  doc.status === 'completed'
                    ? 'bg-neutral-800 text-white hover:bg-neutral-700'
                    : 'pointer-events-none opacity-50 bg-neutral-800 text-neutral-400'
                }`}
              >
                Analyze
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
