'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loadFromStorage, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    loadFromStorage();
  }, []);

  useEffect(() => {
    // If we finished loading and there's no user, redirect
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [user, router]);

  if (!user) return <div className="p-8 text-center text-white">Loading...</div>;

  return (
    <div className="flex h-screen bg-neutral-950">
      {/* Sidebar */}
      <aside className="w-64 border-r border-neutral-800 bg-neutral-900">
        <div className="flex h-16 items-center justify-center border-b border-neutral-800">
          <h1 className="text-xl font-bold text-white">AI Analysis</h1>
        </div>
        <nav className="p-4 space-y-2">
          <Link
            href="/dashboard"
            className="block rounded-md px-4 py-2 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            My Documents
          </Link>
        </nav>
        <div className="absolute bottom-0 w-64 border-t border-neutral-800 p-4">
          <p className="mb-2 text-sm text-neutral-400">{user.email}</p>
          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="w-full rounded bg-red-600/10 px-4 py-2 text-sm font-semibold text-red-500 hover:bg-red-600/20"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-neutral-950 p-8">
        {children}
      </main>
    </div>
  );
}
