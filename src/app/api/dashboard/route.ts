import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const sitesRes = await query('SELECT COUNT(*) FROM sites');
    const movementsRes = await query(`
      SELECT m.*, t.name as tool_name, s.name as site_name, e.name as employee_name, sup.name as supervisor_name
      FROM movements m
      JOIN tools t ON m.tool_id = t.id
      JOIN sites s ON m.site_id = s.id
      JOIN employees e ON m.employee_id = e.id
      JOIN supervisors sup ON m.supervisor_id = sup.id
      ORDER BY m.date_time DESC
      LIMIT 5
    `);
    return NextResponse.json({
      activeSites: parseInt(sitesRes.rows[0].count),
      recentMovements: movementsRes.rows
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
