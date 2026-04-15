import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { name, location } = await req.json();
    const res = await query('UPDATE sites SET name = $1, location = $2 WHERE id = $3 RETURNING *', [name, location, id]);
    return NextResponse.json(res.rows[0]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await query('DELETE FROM sites WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const res = await query('SELECT * FROM sites WHERE id = $1', [id]);
    if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const inventoryRes = await query(`
        SELECT t.id, t.name, t.invoice_number, m.date_time as checked_in_at
        FROM tools t
        JOIN movements m ON t.id = m.tool_id
        WHERE m.id IN (
            SELECT DISTINCT ON (tool_id) id FROM movements ORDER BY tool_id, date_time DESC
        )
        AND m.site_id = $1 AND m.movement_type = 'IN'
    `, [id]);
    
    const historyRes = await query(`
        SELECT m.*, t.name as tool_name, e.name as employee_name, sup.name as supervisor_name
        FROM movements m
        JOIN tools t ON m.tool_id = t.id
        JOIN employees e ON m.employee_id = e.id
        JOIN supervisors sup ON m.supervisor_id = sup.id
        WHERE m.site_id = $1
        ORDER BY m.date_time DESC
    `, [id]);
    
    return NextResponse.json({ site: res.rows[0], inventory: inventoryRes.rows, history: historyRes.rows });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
