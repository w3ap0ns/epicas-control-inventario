'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Users, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/lib/i18n';

export default function EmployeesPage() {
  const { t } = useLanguage();
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/employees');
    setEmployees(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, position })
    });
    setOpen(false);
    load();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2"><Users className="text-blue-600" /> {t('Employees')}</h1>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-blue-700 text-white shadow hover:bg-blue-800 h-9 px-4 py-2">
            <Plus size={18} /> {t('New Employee')}
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t('Create New Employee')}</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2"><Label>{t('Full Name')}</Label><Input required value={name} onChange={e => setName(e.target.value)} /></div>
              <div className="space-y-2"><Label>{t('Position')}</Label><Input value={position} onChange={e => setPosition(e.target.value)} /></div>
              <DialogFooter><Button type="submit">{t('Create')}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? <div className="flex justify-center p-12"><div className="animate-spin text-blue-600 border-4 border-t-transparent rounded-full w-8 h-8" /></div> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {employees.map(emp => (
            <Link href={`/employees/${emp.id}`} key={emp.id}>
              <Card className="hover:shadow-md transition-shadow h-full border-gray-100">
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg text-gray-800">{emp.name}</h3>
                  <div className="text-sm text-gray-500 mt-1">{emp.position || '-'}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {employees.length === 0 && <div className="col-span-full text-center text-gray-500 py-12">{t('No employees found.') || 'No employees found.'}</div>}
        </div>
      )}
    </div>
  );
}
