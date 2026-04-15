'use client';
import { usePathname } from 'next/navigation';
import Header from './Header';
import RecordMovementFab from '../movements/RecordMovementFab';
import { LanguageProvider } from '@/lib/i18n';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === '/login';
  
  return (
    <LanguageProvider>
        <div className="min-h-screen bg-neutral-50 flex flex-col font-sans">
        {!isAuthPage && <Header />}
        <main className={`flex-1 overflow-x-hidden ${!isAuthPage ? 'pt-16' : ''}`}>
            {children}
        </main>
        {!isAuthPage && <RecordMovementFab />}
        </div>
    </LanguageProvider>
  );
}
