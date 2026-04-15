import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';

  if (q.length < 3) {
    return NextResponse.json({ results: [] });
  }

  const formatQuery = `%${q}%`;

  try {
    const [sitesRes, toolsRes, employeesRes, supervisorsRes] = await Promise.all([
      query(`SELECT id, name, location FROM sites WHERE name ILIKE $1 OR location ILIKE $1 LIMIT 5`, [formatQuery]),
      query(`SELECT id, name, invoice_number FROM tools WHERE name ILIKE $1 OR invoice_number ILIKE $1 LIMIT 5`, [formatQuery]),
      query(`SELECT id, name, position FROM employees WHERE name ILIKE $1 OR position ILIKE $1 LIMIT 5`, [formatQuery]),
      query(`SELECT id, name, username FROM supervisors WHERE name ILIKE $1 OR username ILIKE $1 LIMIT 5`, [formatQuery])
    ]);

    const results = [
      ...sitesRes.rows.map(item => ({ type: 'site', item })),
      ...toolsRes.rows.map(item => ({ type: 'tool', item })),
      ...employeesRes.rows.map(item => ({ type: 'employee', item })),
      ...supervisorsRes.rows.map(item => ({ type: 'supervisor', item }))
    ];

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
