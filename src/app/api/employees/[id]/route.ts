import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { name, position } = await req.json();
    const res = await query('UPDATE employees SET name = $1, position = $2 WHERE id = $3 RETURNING *', [name, position, id]);
    return NextResponse.json(res.rows[0]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await query('DELETE FROM employees WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const res = await query('SELECT * FROM employees WHERE id = $1', [id]);
    if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    
    const historyRes = await query(`
        SELECT m.*, t.name as tool_name, s.name as site_name, sup.name as supervisor_name
        FROM movements m
        JOIN tools t ON m.tool_id = t.id
        JOIN sites s ON m.site_id = s.id
        JOIN supervisors sup ON m.supervisor_id = sup.id
        WHERE m.employee_id = $1
        ORDER BY m.date_time DESC
    `, [id]);

    return NextResponse.json({ employee: res.rows[0], history: historyRes.rows });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
