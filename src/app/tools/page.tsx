'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Pickaxe, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/lib/i18n';

export default function ToolsPage() {
  const { t } = useLanguage();
  const [tools, setTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  
  const [name, setName] = useState('');
  const [supplier, setSupplier] = useState('');
  const [invoice, setInvoice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [warrantyDate, setWarrantyDate] = useState('');

  const loadTools = async () => {
    setLoading(true);
    const res = await fetch('/api/tools');
    const data = await res.json();
    setTools(data);
    setLoading(false);
  };

  useEffect(() => { loadTools(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/tools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, supplier, invoice_number: invoice, purchase_date: purchaseDate || null, warranty_expiration_date: warrantyDate || null })
    });
    setOpen(false);
    setName(''); setSupplier(''); setInvoice(''); setPurchaseDate(''); setWarrantyDate('');
    loadTools();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Pickaxe className="text-blue-600" /> {t('Tools')}
          </h1>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-blue-700 text-white shadow hover:bg-blue-800 h-9 px-4 py-2">
            <Plus size={18} /> {t('New Tool')}
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('Create New Tool')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('Tool Name')}</Label>
                <Input id="name" required value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplier">{t('Supplier')}</Label>
                <Input id="supplier" value={supplier} onChange={e => setSupplier(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice">{t('Invoice Number')}</Label>
                <Input id="invoice" value={invoice} onChange={e => setInvoice(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="purchaseDate">{t('Purchase Date')}</Label>
                <Input id="purchaseDate" type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="warrantyDate">{t('Warranty Expiration')}</Label>
                <Input id="warrantyDate" type="date" value={warrantyDate} onChange={e => setWarrantyDate(e.target.value)} />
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tools.map(tool => (
            <Link href={`/tools/${tool.id}`} key={tool.id}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full border-gray-100">
                <CardContent className="p-5">
                  <h3 className="font-bold text-lg text-gray-800 mb-1">{tool.name}</h3>
                  <div className="flex justify-between items-center text-sm text-gray-500 mt-3 pt-3 border-t">
                    <span>{tool.invoice_number ? '#' + tool.invoice_number : 'No Invoice'}</span>
                    <span>{tool.supplier || 'Unknown Supplier'}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {tools.length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-12 bg-white rounded-xl border border-dashed">
              No tools found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
