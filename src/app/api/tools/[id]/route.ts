import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { name, purchase_date, supplier, invoice_number, warranty_expiration_date } = await req.json();
    const res = await query(`
      UPDATE tools SET name=$1, purchase_date=$2, supplier=$3, invoice_number=$4, warranty_expiration_date=$5 
      WHERE id = $6 RETURNING *`, 
      [name, purchase_date || null, supplier || null, invoice_number || null, warranty_expiration_date || null, id]
    );
    return NextResponse.json(res.rows[0]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await query('DELETE FROM tools WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const res = await query('SELECT * FROM tools WHERE id = $1', [id]);
    if (res.rows.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    
    const traceRes = await query(`
        SELECT m.*, s.name as site_name, e.name as employee_name, sup.name as supervisor_name
        FROM movements m
        JOIN sites s ON m.site_id = s.id
        JOIN employees e ON m.employee_id = e.id
        JOIN supervisors sup ON m.supervisor_id = sup.id
        WHERE m.tool_id = $1
        ORDER BY m.date_time DESC
    `, [id]);

    return NextResponse.json({ tool: res.rows[0], traceability: traceRes.rows });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
