'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { MapPin, Pickaxe, ArrowLeft, Trash2, Pencil, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';

export default function SiteDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');

  const loadData = () => {
    fetch(`/api/sites/${id}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(d.error);
        else {
          setData(d);
          if (d.site) {
            setName(d.site.name || '');
            setLocation(d.site.location || '');
          }
        }
      });
  };

  useEffect(() => { 
    loadData(); 
    window.addEventListener('movement-recorded', loadData);
    return () => window.removeEventListener('movement-recorded', loadData);
  }, [id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/sites/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, location })
    });
    setEditOpen(false);
    loadData();
  };

  const handleDelete = async () => {
    if (!confirm(t('Are you sure you want to delete this site?'))) return;
    const res = await fetch(`/api/sites/${id}`, { method: 'DELETE' });
    const result = await res.json();
    if (result.error) {
      alert(result.error);
    } else {
      router.push('/sites');
    }
  };

  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!data) return <div className="flex justify-center p-12"><div className="animate-spin text-blue-600 border-4 border-t-transparent rounded-full w-8 h-8"></div></div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/sites')}>
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{data.site.name}</h1>
            <div className="text-gray-500 text-sm flex items-center gap-1 mt-1">
              <MapPin size={14} /> {data.site.location}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-blue-100 text-blue-700 hover:bg-blue-200 h-9 px-4 py-2">
              <Pencil size={16} /> <span className="hidden sm:inline">{t('Edit')}</span>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{t('Edit')} {t('Site')}</DialogTitle></DialogHeader>
              <form onSubmit={handleUpdate} className="space-y-4 pt-4">
                <div className="space-y-2"><Label>{t('Site Name')}</Label><Input required value={name} onChange={e => setName(e.target.value)} /></div>
                <div className="space-y-2"><Label>{t('Location')}</Label><Input value={location} onChange={e => setLocation(e.target.value)} /></div>
                <DialogFooter><Button type="submit">{t('Save Changes')}</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          <Button variant="destructive" size="sm" onClick={handleDelete} className="flex gap-2 h-9 px-4 py-2">
             <Trash2 size={16} /> <span className="hidden sm:inline">{t('Delete')}</span>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Pickaxe size={20} className="text-blue-600" /> {t('Current Inventory')}
          </CardTitle>
          <CardDescription>{t('Tools currently located at this site')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.inventory?.map((tool: any) => (
              <Link href={`/tools/${tool.id}`} key={tool.id}>
                <div className="p-4 border rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
                  <div className="font-semibold text-gray-800">{tool.name}</div>
                  <div className="text-sm text-gray-500 mt-1 flex justify-between">
                    <span>{t('Invoice:')} {tool.invoice_number || '-'}</span>
                    <span>{new Date(tool.checked_in_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </Link>
            ))}
            {data.inventory?.length === 0 && (
               <div className="col-span-full py-8 text-center text-gray-500">{t('No active tools at this site.')}</div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ArrowRightLeft size={20} className="text-blue-600" /> {t('Movement History')}</CardTitle>
          <CardDescription>{t('All check-ins and check-outs at this site')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.history?.map((mov: any) => (
              <div key={mov.id} className="p-4 border rounded-xl hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-2">
                    <div className={`font-bold uppercase tracking-wider text-xs ${mov.movement_type === 'IN' ? 'text-green-600' : 'text-amber-600'}`}>{t(mov.movement_type)}</div>
                    <time className="text-xs text-gray-500 font-medium">{new Date(mov.date_time).toLocaleString()}</time>
                </div>
                <div className="text-lg font-bold text-gray-800">{mov.tool_name}</div>
                <div className="text-sm text-gray-600 mt-1">{t('Handled by:')} {mov.employee_name}</div>
              </div>
            ))}
            {data.history?.length === 0 && <div className="text-center text-gray-500 py-8 bg-gray-50 rounded-xl">{t('No movements found for this site.')}</div>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
