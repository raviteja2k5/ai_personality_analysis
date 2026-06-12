import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 px-4 text-center">
      <div className="max-w-3xl space-y-8">
        <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-7xl">
          Understand Personalities with <span className="text-blue-500">AI</span>
        </h1>
        <p className="text-lg text-neutral-400 sm:text-xl">
          Upload documents, chat with our AI, and extract deep personality insights using Google Gemini and Qdrant Vector Search.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/login"
            className="rounded-full bg-blue-600 px-8 py-4 font-semibold text-white transition hover:bg-blue-700"
          >
            Get Started
          </Link>
          <Link
            href="/register"
            className="rounded-full border border-neutral-700 bg-neutral-900 px-8 py-4 font-semibold text-white transition hover:bg-neutral-800"
          >
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
