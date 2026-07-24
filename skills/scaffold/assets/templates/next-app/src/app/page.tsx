import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {{PROJECT_NAME}}
        </h1>
        <p className="text-gray-600 mb-6">
          Built with Next.js + TypeScript + Tailwind
        </p>
        <div className="space-y-4">
          <a
            href="https://nextjs.org/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-center"
          >
            Read the Docs
          </a>
          <p className="text-sm text-gray-500 text-center">
            Edit <code className="bg-gray-100 px-1 rounded">src/app/page.tsx</code> and save to test HMR
          </p>
        </div>
      </div>
    </main>
  );
}
