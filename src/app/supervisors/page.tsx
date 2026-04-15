'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { UserCircle, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function SupervisorsPage() {
  const { t } = useLanguage();
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/supervisors');
    setSupervisors(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/supervisors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, username, password })
    });
    setOpen(false);
    setName(''); setUsername(''); setPassword('');
    load();
  };

  const handleDelete = async (id: string, isDefault: boolean) => {
    if (isDefault) {
        // Just hardcode the system alert, it's a rare case
      alert('Cannot delete the default administrator account.');
      return;
    }
    if (!confirm('Delete this supervisor?')) return;
    
    const res = await fetch(`/api/supervisors/${id}`, { method: 'DELETE' });
    const result = await res.json();
    if (result.error) alert(result.error);
    else load();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2"><UserCircle className="text-blue-600" /> {t('Supervisors')}</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-blue-700 text-white shadow hover:bg-blue-800 h-9 px-4 py-2">
            <Plus size={18} /> {t('New Supervisor')}
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t('Create New Supervisor')}</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2"><Label>{t('Full Name')}</Label><Input required value={name} onChange={e => setName(e.target.value)} /></div>
              <div className="space-y-2"><Label>{t('Username')}</Label><Input required value={username} onChange={e => setUsername(e.target.value)} /></div>
              <div className="space-y-2"><Label>{t('Password')}</Label><Input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
              <DialogFooter><Button type="submit">{t('Create')}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      {loading ? <div className="flex justify-center p-12"><div className="animate-spin text-blue-600 border-4 border-t-transparent rounded-full w-8 h-8" /></div> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {supervisors.map(sup => (
            <Card key={sup.id} className="hover:shadow-md transition-shadow h-full border-gray-100 flex flex-col p-6 gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center shrink-0">
                      <UserCircle size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-800 leading-tight">{sup.name}</h3>
                    <div className="text-sm text-gray-500">@{sup.username}</div>
                    {sup.is_default && <span className="inline-block mt-1 bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">{t('Default Admin')}</span>}
                  </div>
                </div>
                {!sup.is_default && (
                  <div className="mt-auto pt-4 border-t border-gray-50 flex justify-end">
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(sup.id, sup.is_default)} className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2">
                       <Trash2 size={16} /> {t('Delete')}
                    </Button>
                  </div>
                )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
