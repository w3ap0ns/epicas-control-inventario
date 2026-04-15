'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Pickaxe, ArrowLeft, Trash2, ArrowRightLeft, Pencil } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function ToolDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const [data, setData] = useState<any>(null);
  
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState('');
  const [supplier, setSupplier] = useState('');
  const [invoice, setInvoice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [warrantyDate, setWarrantyDate] = useState('');

  const loadData = () => {
    fetch(`/api/tools/${id}`).then(r => r.json()).then(d => {
      setData(d);
      if (d.tool) {
        setName(d.tool.name || '');
        setSupplier(d.tool.supplier || '');
        setInvoice(d.tool.invoice_number || '');
        setPurchaseDate(d.tool.purchase_date ? d.tool.purchase_date.split('T')[0] : '');
        setWarrantyDate(d.tool.warranty_expiration_date ? d.tool.warranty_expiration_date.split('T')[0] : '');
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
    await fetch(`/api/tools/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, supplier, invoice_number: invoice, purchase_date: purchaseDate || null, warranty_expiration_date: warrantyDate || null })
    });
    setEditOpen(false);
    loadData();
  };

  const handleDelete = async () => {
    if (!confirm(t('Delete this tool?'))) return;
    await fetch(`/api/tools/${id}`, { method: 'DELETE' });
    router.push('/tools');
  };

  if (!data) return <div className="flex justify-center p-12"><div className="animate-spin text-blue-600 border-4 border-t-transparent rounded-full w-8 h-8" /></div>;
  if (data.error) return <div className="p-8 text-red-500">{data.error}</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/tools')}><ArrowLeft size={20} /></Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{data.tool.name}</h1>
            <div className="text-gray-500 text-sm flex flex-wrap items-center gap-3 mt-2">
              <span className="bg-gray-100 px-2 py-1 rounded">{t('Invoice:')} {data.tool.invoice_number || '-'}</span>
              <span className="bg-gray-100 px-2 py-1 rounded">{t('Supplier')} {data.tool.supplier || '-'}</span>
              <span className="bg-gray-100 px-2 py-1 rounded">{t('Purchased:')} {data.tool.purchase_date ? new Date(data.tool.purchase_date).toLocaleDateString() : '-'}</span>
              <span className="bg-amber-50 text-amber-700 px-2 py-1 rounded font-medium border border-amber-100">
                {t('Warranty:')} {data.tool.warranty_expiration_date ? new Date(data.tool.warranty_expiration_date).toLocaleDateString() : '-'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-blue-100 text-blue-700 hover:bg-blue-200 h-9 px-4 py-2">
              <Pencil size={16} /> <span className="hidden sm:inline">{t('Edit')}</span>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{t('Edit Tool')}</DialogTitle></DialogHeader>
              <form onSubmit={handleUpdate} className="space-y-4 pt-4">
                <div className="space-y-2"><Label>{t('Tool Name')}</Label><Input required value={name} onChange={e => setName(e.target.value)} /></div>
                <div className="space-y-2"><Label>{t('Supplier')}</Label><Input value={supplier} onChange={e => setSupplier(e.target.value)} /></div>
                <div className="space-y-2"><Label>{t('Invoice Number')}</Label><Input value={invoice} onChange={e => setInvoice(e.target.value)} /></div>
                <div className="space-y-2"><Label>{t('Purchase Date')}</Label><Input type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} /></div>
                <div className="space-y-2"><Label>{t('Warranty Expiration')}</Label><Input type="date" value={warrantyDate} onChange={e => setWarrantyDate(e.target.value)} /></div>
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
          <CardTitle className="flex items-center gap-2"><ArrowRightLeft size={20} className="text-blue-600" /> {t('Traceability & History')}</CardTitle>
          <CardDescription>{t('All check-ins and check-outs for this tool')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-300 before:to-transparent">
            {data.traceability?.map((mov: any, i: number) => (
              <div key={mov.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active py-2">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white ${mov.movement_type === 'IN' ? 'bg-green-500' : 'bg-amber-500'} shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow absolute left-0 md:left-1/2 -translate-x-1/2`} />
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border border-gray-100 shadow-sm ml-12 md:ml-0 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-1">
                    <div className={`font-bold uppercase tracking-wider text-xs ${mov.movement_type === 'IN' ? 'text-green-600' : 'text-amber-600'}`}>{t(mov.movement_type)}</div>
                    <time className="text-xs text-gray-500 font-medium">{new Date(mov.date_time).toLocaleString()}</time>
                  </div>
                  <div className="text-lg text-gray-800 font-bold mb-2">{mov.site_name}</div>
                  <div className="text-sm text-gray-600 flex flex-col gap-1">
                    <div><span className="font-medium">{t('Handled by:')}</span> {mov.employee_name}</div>
                    <div><span className="font-medium">{t('Supervisor:')}</span> {mov.supervisor_name}</div>
                    {mov.comments && <div className="mt-3 p-3 bg-gray-50 rounded italic text-xs text-gray-600 border border-gray-100">{mov.comments}</div>}
                  </div>
                </div>
              </div>
            ))}
            {data.traceability?.length === 0 && <div className="text-center text-gray-500 py-8 relative z-10 bg-gray-50 rounded-xl">{t('No movements recorded yet.')}</div>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
