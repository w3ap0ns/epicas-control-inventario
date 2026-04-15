import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 10;
    const offset = (page - 1) * limit;

    const res = await query(`
      SELECT m.*, t.name as tool_name, s.name as site_name, e.name as employee_name, sup.name as supervisor_name
      FROM movements m
      JOIN tools t ON m.tool_id = t.id
      JOIN sites s ON m.site_id = s.id
      JOIN employees e ON m.employee_id = e.id
      JOIN supervisors sup ON m.supervisor_id = sup.id
      ORDER BY m.date_time DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const countRes = await query('SELECT COUNT(*) FROM movements');
    return NextResponse.json({
      movements: res.rows,
      total: parseInt(countRes.rows[0].count),
      page,
      totalPages: Math.ceil(parseInt(countRes.rows[0].count) / limit)
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { tool_id, site_id, supervisor_id, employee_id, movement_type, comments } = await req.json();
    const res = await query(`
      INSERT INTO movements (tool_id, site_id, supervisor_id, employee_id, movement_type, comments)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `, [tool_id, site_id, supervisor_id, employee_id, movement_type, comments]);
    return NextResponse.json(res.rows[0]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
