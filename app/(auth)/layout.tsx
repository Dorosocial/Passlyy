import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="p-4">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-700 flex items-center justify-center">
            <span className="text-white font-extrabold text-sm">P</span>
          </div>
          <span className="font-extrabold text-gray-900 text-lg">Passly</span>
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center p-4">{children}</div>
    </div>
  );
}
