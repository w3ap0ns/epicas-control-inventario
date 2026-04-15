import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { tool_id, site_id, employee_id, movement_type, comments } = await req.json();
    
    const res = await query(
      `UPDATE movements SET tool_id = $1, site_id = $2, employee_id = $3, movement_type = $4, comments = $5 WHERE id = $6 RETURNING *`, 
      [tool_id, site_id, employee_id, movement_type, comments, id]
    );
    return NextResponse.json(res.rows[0]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await query('DELETE FROM movements WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
