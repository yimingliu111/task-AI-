import { Router } from 'express';
import { z } from 'zod';
import { queryAll, queryOne, execute, normalizeRow } from '../db.js';

const router = Router();

const createTaskSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(200),
  priority: z.enum(['high', 'medium', 'low']),
  project: z.string().min(1).max(50),
  status: z.enum(['todo', 'doing', 'done']).default('todo'),
  order: z.number().int().default(0),
  dueDate: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  project: z.string().min(1).max(50).optional(),
  status: z.enum(['todo', 'doing', 'done']).optional(),
  order: z.number().int().optional(),
  dueDate: z.string().nullable().optional(),
});

// GET /api/tasks
router.get('/', (req, res) => {
  const { status, project } = req.query;
  const conditions: string[] = [];
  const params: Record<string, unknown> = {};

  if (status && typeof status === 'string') {
    conditions.push('status = :status');
    params[':status'] = status;
  }
  if (project && typeof project === 'string') {
    conditions.push('project = :project');
    params[':project'] = project;
  }

  let sql = 'SELECT * FROM tasks';
  if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ');
  sql += ' ORDER BY "order" ASC, created_at DESC';

  const tasks = queryAll(sql, params);
  res.json(tasks.map(normalizeRow));
});

// GET /api/tasks/stats
router.get('/stats', (_req, res) => {
  const total = queryOne('SELECT COUNT(*) as count FROM tasks');
  const byStatus = queryAll('SELECT status, COUNT(*) as count FROM tasks GROUP BY status');
  const byPriority = queryAll('SELECT priority, COUNT(*) as count FROM tasks GROUP BY priority');
  const byProject = queryAll(
    "SELECT project, COUNT(*) as total, SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as done FROM tasks GROUP BY project"
  );
  const overdue = queryOne(
    "SELECT COUNT(*) as count FROM tasks WHERE due_date IS NOT NULL AND due_date < date('now') AND status != 'done'"
  );
  const dailyDone = queryAll(`
    SELECT date(completed_at) as date, COUNT(*) as count
    FROM tasks
    WHERE completed_at IS NOT NULL AND completed_at >= datetime('now', '-7 days')
    GROUP BY date(completed_at)
    ORDER BY date ASC
  `);

  res.json({
    total: total?.count || 0,
    overdue: overdue?.count || 0,
    byStatus: Object.fromEntries(byStatus.map((s: Record<string, unknown>) => [s.status, s.count])),
    byPriority: Object.fromEntries(byPriority.map((p: Record<string, unknown>) => [p.priority, p.count])),
    byProject: byProject.map((p: Record<string, unknown>) => ({ project: p.project, total: p.total, done: p.done })),
    dailyDone: dailyDone.map((d: Record<string, unknown>) => ({ date: d.date, count: d.count })),
  });
});

// POST /api/tasks
router.post('/', (req, res) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  const { id, title, priority, project, status, order, dueDate, createdAt } = parsed.data;

  execute(
    `INSERT INTO tasks (id, title, priority, project, status, "order", due_date, created_at)
     VALUES (:id, :title, :priority, :project, :status, :order, :dueDate, :createdAt)`,
    { ':id': id, ':title': title, ':priority': priority, ':project': project,
      ':status': status, ':order': order, ':dueDate': dueDate || null,
      ':createdAt': createdAt || new Date().toISOString() }
  );

  const task = queryOne('SELECT * FROM tasks WHERE id = :id', { ':id': id });
  res.status(201).json(normalizeRow(task!));
});

// PATCH /api/tasks/:id
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const existing = queryOne('SELECT * FROM tasks WHERE id = :id', { ':id': id });
  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  const updates = parsed.data;
  const setClauses: string[] = [];
  const params: Record<string, unknown> = { ':id': id };

  if (updates.title !== undefined) { setClauses.push('title = :title'); params[':title'] = updates.title; }
  if (updates.priority !== undefined) { setClauses.push('priority = :priority'); params[':priority'] = updates.priority; }
  if (updates.project !== undefined) { setClauses.push('project = :project'); params[':project'] = updates.project; }
  if (updates.status !== undefined) {
    setClauses.push('status = :status');
    params[':status'] = updates.status;
    setClauses.push(updates.status === 'done'
      ? "completed_at = datetime('now')"
      : 'completed_at = NULL');
  }
  if (updates.order !== undefined) { setClauses.push('"order" = :order'); params[':order'] = updates.order; }
  if (updates.dueDate !== undefined) { setClauses.push('due_date = :dueDate'); params[':dueDate'] = updates.dueDate; }

  if (setClauses.length > 0) {
    execute(`UPDATE tasks SET ${setClauses.join(', ')} WHERE id = :id`, params);
  }

  const updated = queryOne('SELECT * FROM tasks WHERE id = :id', { ':id': id });
  res.json(normalizeRow(updated!));
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const existing = queryOne('SELECT * FROM tasks WHERE id = :id', { ':id': id });
  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  execute('DELETE FROM tasks WHERE id = :id', { ':id': id });
  res.json({ success: true });
});

export default router;
