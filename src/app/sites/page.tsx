'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/lib/i18n';

export default function SitesPage() {
  const { t } = useLanguage();
  const [sites, setSites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');

  const loadSites = async () => {
    setLoading(true);
    const res = await fetch('/api/sites');
    const data = await res.json();
    setSites(data);
    setLoading(false);
  };

  useEffect(() => { loadSites(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/sites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, location })
    });
    setOpen(false);
    setName(''); setLocation('');
    loadSites();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <MapPin className="text-blue-600" /> {t('Sites')}
          </h1>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-blue-700 text-white shadow hover:bg-blue-800 h-9 px-4 py-2">
            <Plus size={18} /> {t('New Site')}
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('Create New Site')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('Site Name')}</Label>
                <Input id="name" required value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">{t('Location')}</Label>
                <Input id="location" value={location} onChange={e => setLocation(e.target.value)} />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full sm:w-auto">{t('Create')}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><div className="animate-spin text-blue-600 border-4 border-t-transparent rounded-full w-8 h-8"></div></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sites.map(site => (
            <Link href={`/sites/${site.id}`} key={site.id}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full border-gray-100">
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg text-gray-800 mb-1">{site.name}</h3>
                  <div className="flex items-center text-sm text-gray-500 gap-1 mt-2">
                    <MapPin size={14} /> {site.location || '-'}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {sites.length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-12 bg-white rounded-xl border border-dashed">
              No sites found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
