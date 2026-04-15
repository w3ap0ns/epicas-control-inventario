'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, Search, X, Hammer, HardHat, Pickaxe, MapPin, Users, UserCircle, LogOut, ArrowRightLeft } from 'lucide-react';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { useLanguage } from '@/lib/i18n';

export default function Header() {
  const { t, language, setLanguage } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<{ type: string, item: any }[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.length >= 3) {
        fetch(`/api/search?q=${searchTerm}`)
          .then(res => res.json())
          .then(data => setSearchResults(data.results || []));
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setMenuOpen(false);
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    { label: 'Home', href: '/', icon: <HardHat size={20} /> },
    { label: 'Movements', href: '/movements', icon: <ArrowRightLeft size={20} /> },
    { label: 'Tools', href: '/tools', icon: <Pickaxe size={20} /> },
    { label: 'Sites', href: '/sites', icon: <MapPin size={20} /> },
    { label: 'Employees', href: '/employees', icon: <Users size={20} /> },
    { label: 'Supervisors', href: '/supervisors', icon: <UserCircle size={20} /> }
  ];

  return (
    <header className="fixed top-0 w-full h-16 bg-blue-700 text-white shadow-md z-50 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="text-white hover:bg-blue-800" onClick={() => setMenuOpen(true)}>
          <Menu size={24} />
        </Button>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-[280px] sm:w-[350px] bg-white pt-10">
            <SheetHeader>
              <SheetTitle className="flex items-center text-blue-700 gap-2 mb-6 text-xl">
                <Hammer size={24} /> {t('Tool Tracker')}
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-2">
              {navItems.map(item => (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="flex items-center gap-4 text-gray-700 hover:text-blue-700 p-3 rounded-md hover:bg-blue-50 transition-colors font-medium">
                  {item.icon} {t(item.label)}
                </Link>
              ))}
              <div className="border-t border-gray-100 my-4" />
              <div className="flex bg-gray-100 p-1 rounded-full mb-4">
                <button type="button" onClick={() => setLanguage('en')} className={`flex-1 text-sm py-1.5 rounded-full font-bold transition-colors ${language === 'en' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'}`}>English</button>
                <button type="button" onClick={() => setLanguage('es')} className={`flex-1 text-sm py-1.5 rounded-full font-bold transition-colors ${language === 'es' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'}`}>Español</button>
              </div>
              <button type="button" onClick={handleLogout} className="flex items-center justify-start gap-4 text-red-600 hover:text-red-700 hover:bg-red-50 p-3 rounded-md w-full font-medium transition-colors">
                <LogOut size={20} /> {t('Logout')}
              </button>
            </div>
          </SheetContent>
        </Sheet>
        
        {!isSearching && (
          <Link href="/" className="font-bold text-xl hidden sm:flex items-center gap-2">
            {t('Tool Tracker')}
          </Link>
        )}
      </div>

      <div className={`transition-all duration-300 ease-in-out ${isSearching ? 'w-full ml-4' : 'w-10 sm:w-64 bg-transparent sm:bg-blue-800 rounded-full'}`}>
        {!isSearching ? (
          <Button variant="ghost" size="icon" className="sm:hidden text-white ml-auto flex" onClick={() => setIsSearching(true)}>
            <Search size={22} />
          </Button>
        ) : null}

        <div className={`${isSearching ? 'flex' : 'hidden sm:flex'} items-center bg-blue-800 rounded-full px-3 py-1.5 focus-within:ring-2 focus-within:ring-white w-full`}>
          <Search size={18} className="text-blue-300 min-w-4" />
          <input
            type="text"
            placeholder={t('Search tools, sites...')}
            value={searchTerm}
            className="bg-transparent border-none outline-none text-white placeholder-blue-300 pl-3 w-full text-sm"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {isSearching && (
            <Button variant="ghost" size="icon" className="h-6 w-6 text-blue-300 hover:text-white" onClick={() => { setIsSearching(false); setSearchTerm(''); }}>
              <X size={16} />
            </Button>
          )}
        </div>

        {searchTerm.length >= 3 && (
          <div className="absolute top-16 left-0 w-full bg-white shadow-xl max-h-[70vh] overflow-y-auto text-gray-800 border-t z-50">
            {searchResults.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No results found for "{searchTerm}"</div>
            ) : (
              <ul className="flex flex-col">
                {searchResults.map((result, idx) => (
                  <li key={idx} className="border-b last:border-0 hover:bg-gray-50">
                    <Link href={`/${result.type}s/${result.item.id}`} className="block p-4" onClick={() => { setIsSearching(false); setSearchTerm(''); }}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{result.item.name || result.item.username}</span>
                        <span className="text-[10px] px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-bold uppercase tracking-wider">{result.type}</span>
                      </div>
                      {result.type === 'tool' && <div className="text-sm text-gray-500 line-clamp-1 mt-1">Inv: {result.item.invoice_number || 'N/A'}</div>}
                      {result.type === 'site' && <div className="text-sm text-gray-500 line-clamp-1 mt-1">{result.item.location || 'N/A'}</div>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
