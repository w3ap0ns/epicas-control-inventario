'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRightLeft, Plus } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function RecordMovementFab() {
  const { t } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tools, setTools] = useState([]);
  const [sites, setSites] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<any>(null);

  const [toolId, setToolId] = useState('');
  const [siteId, setSiteId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [movementType, setMovementType] = useState('IN');
  const [comments, setComments] = useState('');

  useEffect(() => {
    if (open && tools.length === 0) {
      Promise.all([
        fetch('/api/tools').then(r => r.json()),
        fetch('/api/sites').then(r => r.json()),
        fetch('/api/employees').then(r => r.json()),
        fetch('/api/auth/me').then(r => r.json())
      ]).then(([t, s, e, auth]) => {
        setTools(t); setSites(s); setEmployees(e); setSession(auth.user);
      });
    }
  }, [open, tools.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/movements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tool_id: parseInt(toolId),
        site_id: parseInt(siteId),
        employee_id: parseInt(employeeId),
        supervisor_id: session?.id,
        movement_type: movementType,
        comments
      })
    });
    setLoading(false);
    if(res.ok) {
        setToolId(''); setSiteId(''); setEmployeeId(''); setComments('');
        setOpen(false);
        router.refresh(); // Refresh Next cache bounds
        window.dispatchEvent(new Event('movement-recorded')); // Trigger client soft-reload components instantly
    } else {
        alert('Failed to record movement. Try again.');
    }
  };

  return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className="fixed bottom-6 right-6 sm:bottom-12 sm:right-12 w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95 z-40">
            <Plus size={32} />
        </DialogTrigger>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl"><ArrowRightLeft className="text-blue-600" /> {t('Record Movement')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
                <Label>{t('Movement Type')}</Label>
                <Select value={movementType} onValueChange={(val) => setMovementType(val || 'IN')} required>
                    <SelectTrigger className={movementType === 'OUT' ? 'border-amber-500 shadow-sm' : 'border-green-500 shadow-sm'}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="z-[200]">
                        <SelectItem value="IN">{t('Check IN (Receive at Site)')}</SelectItem>
                        <SelectItem value="OUT">{t('Check OUT (Return/Remove from Site)')}</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>{t('Tool')}</Label>
                <Select value={toolId} onValueChange={(val) => setToolId(val || '')} required>
                    <SelectTrigger><SelectValue placeholder={t('Select a tool')} /></SelectTrigger>
                    <SelectContent className="z-[200]">{tools.map((t: any) => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>{t('Site')}</Label>
                <Select value={siteId} onValueChange={(val) => setSiteId(val || '')} required>
                    <SelectTrigger><SelectValue placeholder={t('Select destination site')} /></SelectTrigger>
                    <SelectContent className="z-[200]">{sites.map((s: any) => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>{t('Employee')}</Label>
                <Select value={employeeId} onValueChange={(val) => setEmployeeId(val || '')} required>
                    <SelectTrigger><SelectValue placeholder={t('Select responsible employee')} /></SelectTrigger>
                    <SelectContent className="z-[200]">{employees.map((e: any) => <SelectItem key={e.id} value={e.id.toString()}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>{t('Comments (Optional)')}</Label>
                <Input value={comments} onChange={(e) => setComments(e.target.value)} placeholder={t('Condition of the tool, notes...')} />
            </div>
            <Button type="submit" className="w-full text-base bg-blue-700 hover:bg-blue-800 h-11" disabled={loading}>
                {loading ? t('Recording...') : t('Record Movement')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
  );
}
