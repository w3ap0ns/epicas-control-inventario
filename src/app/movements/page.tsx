'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRightLeft, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function MovementsPage() {
  const [data, setData] = useState<any>({ movements: [], page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loadingList, setLoadingList] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editingMov, setEditingMov] = useState<any>(null);
  const [tools, setTools] = useState([]);
  const [sites, setSites] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [updating, setUpdating] = useState(false);

  const loadMovements = async (p: number) => {
    setLoadingList(true);
    const res = await fetch(`/api/movements?page=${p}&stamp=${Date.now()}`); // Force uncached load on Next pages
    setData(await res.json());
    setLoadingList(false);
  };

  useEffect(() => { loadMovements(page); }, [page]);

  useEffect(() => {
    const handleReload = () => loadMovements(page);
    window.addEventListener('movement-recorded', handleReload);
    return () => window.removeEventListener('movement-recorded', handleReload);
  }, [page]);

  const openEdit = async (mov: any) => {
    if (tools.length === 0) {
      Promise.all([
        fetch('/api/tools').then(r => r.json()),
        fetch('/api/sites').then(r => r.json()),
        fetch('/api/employees').then(r => r.json())
      ]).then(([t, s, e]) => {
        setTools(t); setSites(s); setEmployees(e);
      });
    }
    setEditingMov({
        id: mov.id,
        tool_id: mov.tool_id.toString(),
        site_id: mov.site_id.toString(),
        employee_id: mov.employee_id.toString(),
        movement_type: mov.movement_type,
        comments: mov.comments || ''
    });
    setEditOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    const res = await fetch(`/api/movements/${editingMov.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingMov)
    });
    setUpdating(false);
    if(res.ok) {
        setEditOpen(false);
        loadMovements(page);
    } else {
        alert('Failed to update movement.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this movement record?')) return;
    const res = await fetch(`/api/movements/${id}`, { method: 'DELETE' });
    if(res.ok) {
        loadMovements(page);
    } else {
        alert('Failed to delete movement.');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 pb-24 relative min-h-[90vh]">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            <ArrowRightLeft className="text-blue-600" /> All Movements
        </h1>
      </div>

      {loadingList ? <div className="flex justify-center p-12"><div className="animate-spin text-blue-600 border-4 border-t-transparent rounded-full w-8 h-8" /></div> : (
        <Card className="shadow-sm border-gray-100">
            <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                    {data.movements?.map((mov: any) => (
                        <div key={mov.id} className="p-4 sm:p-6 hover:bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors group">
                            <div className="flex gap-4 items-start sm:items-center">
                                <div className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center text-white ${mov.movement_type === 'IN' ? 'bg-green-500' : 'bg-amber-500'}`}>
                                    <ArrowRightLeft size={20} />
                                </div>
                                <div className="max-w-[200px] sm:max-w-md">
                                    <h3 className="font-bold text-lg text-gray-800 break-words">{mov.tool_name}</h3>
                                    <p className="text-sm text-gray-600 mt-1">
                                        <span className="font-medium text-gray-900">{mov.movement_type === 'IN' ? 'Checked IN to' : 'Checked OUT from'}</span> {mov.site_name} <br className="sm:hidden" />
                                        by <span className="font-medium">{mov.employee_name}</span>
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3">
                                <div className="flex items-center gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                    <Button variant="outline" size="sm" onClick={() => openEdit(mov)} className="h-8 px-2 text-blue-600 hover:text-blue-700 bg-white shadow-sm border-blue-200 hover:border-blue-300">
                                        <Pencil size={14} className="sm:mr-1" /> <span className="hidden sm:inline">Edit</span>
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDelete(mov.id)} className="h-8 px-2 shadow-sm">
                                        <Trash2 size={14} className="sm:mr-1" /> <span className="hidden sm:inline">Delete</span>
                                    </Button>
                                </div>
                                <div className="text-right">
                                    <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${mov.movement_type === 'IN' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                        {mov.movement_type === 'IN' ? 'CHECK-IN' : 'CHECK-OUT'}
                                    </span>
                                    <time className="block text-xs text-gray-400 font-medium mt-1.5">{new Date(mov.date_time).toLocaleString()}</time>
                                </div>
                            </div>
                        </div>
                    ))}
                    {data.movements?.length === 0 && <div className="p-12 text-center text-gray-500">No movements recorded yet.</div>}
                </div>
            </CardContent>
            
            {data.totalPages > 1 && (
                <div className="flex items-center justify-between p-4 border-t bg-gray-50 rounded-b-xl">
                    <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="gap-2">
                        <ChevronLeft size={16} /> Previous
                    </Button>
                    <span className="text-sm text-gray-500 font-medium">Page {page} of {data.totalPages}</span>
                    <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages} className="gap-2">
                        Next <ChevronRight size={16} />
                    </Button>
                </div>
            )}
        </Card>
      )}

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Edit Movement</DialogTitle></DialogHeader>
            {editingMov && (
                <form onSubmit={handleUpdate} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Movement Type</Label>
                        <Select value={editingMov.movement_type} onValueChange={v => setEditingMov({...editingMov, movement_type: v})} required>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="z-[200]">
                                <SelectItem value="IN">Check IN (Receive at Site)</SelectItem>
                                <SelectItem value="OUT">Check OUT (Return/Remove from Site)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Tool</Label>
                        <Select value={editingMov.tool_id} onValueChange={v => setEditingMov({...editingMov, tool_id: v})} required>
                            <SelectTrigger><SelectValue/></SelectTrigger>
                            <SelectContent className="z-[200]">{tools.map((t: any) => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Site</Label>
                        <Select value={editingMov.site_id} onValueChange={v => setEditingMov({...editingMov, site_id: v})} required>
                            <SelectTrigger><SelectValue/></SelectTrigger>
                            <SelectContent className="z-[200]">{sites.map((s: any) => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Employee</Label>
                        <Select value={editingMov.employee_id} onValueChange={v => setEditingMov({...editingMov, employee_id: v})} required>
                            <SelectTrigger><SelectValue/></SelectTrigger>
                            <SelectContent className="z-[200]">{employees.map((e: any) => <SelectItem key={e.id} value={e.id.toString()}>{e.name}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Comments</Label>
                        <Input value={editingMov.comments} onChange={e => setEditingMov({...editingMov, comments: e.target.value})} />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={updating}>{updating ? 'Saving...' : 'Save Changes'}</Button>
                    </DialogFooter>
                </form>
            )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
