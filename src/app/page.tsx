'use client';
import { useState, useEffect } from 'react';
import { Pickaxe, MapPin, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';

export default function Home() {
  const { t } = useLanguage();
  const [data, setData] = useState<any>(null);

  const loadData = () => {
    fetch('/api/dashboard').then(r => r.json()).then(setData);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('movement-recorded', loadData);
    return () => window.removeEventListener('movement-recorded', loadData);
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800">{t('Dashboard')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{t('Active Sites')}</p>
            <p className="text-3xl font-bold text-blue-700 mt-1">{data ? data.activeSites : '-'}</p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
            <MapPin size={24} />
          </div>
        </div>
      </div>
      
      <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">{t('Recent Tool Movements')}</h2>
            <Link href="/movements" className="text-blue-600 text-sm font-medium hover:underline">{t('View all')}</Link>
        </div>
        
        {!data ? (
             <div className="flex justify-center p-8"><div className="animate-spin text-blue-600 border-4 border-t-transparent rounded-full w-8 h-8" /></div>
        ) : (
            <div className="space-y-4">
            {data.recentMovements?.map((mov: any) => (
                <div key={mov.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 ${mov.movement_type === 'IN' ? 'bg-green-500' : 'bg-amber-500'}`}>
                            <ArrowRightLeft size={18} />
                        </div>
                        <div>
                            <p className="font-bold text-gray-800">{mov.tool_name}</p>
                            <p className="text-sm text-gray-500">
                                {t(mov.movement_type === 'IN' ? 'Checked IN to' : 'Checked OUT from')} <span className="font-semibold text-gray-700">{mov.site_name}</span> {t('by')} {mov.employee_name}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider ${mov.movement_type === 'IN' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                            {t(mov.movement_type)}
                        </span>
                        <p className="text-xs text-gray-400 mt-2 font-medium">{new Date(mov.date_time).toLocaleString()}</p>
                    </div>
                </div>
            ))}
            {data.recentMovements?.length === 0 && <p className="text-gray-500 text-sm text-center py-4">{t('No recent movements.')}</p>}
            </div>
        )}
      </div>
    </div>
  );
}
