import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

type GroupedTodos = {
  [date: string]: {
    id: string;
    title: string;
    completedAt: Date;
  }[];
};

export default async function HistoryPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  // Fetch history records
  const histories = await db.history.findMany({
    where: { 
      userId: session.userId as string
    },
    orderBy: { completedAt: 'desc' },
  });

  // Group by date
  const grouped: GroupedTodos = {};
  
  const today = new Date().toLocaleDateString('th-TH');
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toLocaleDateString('th-TH');

  histories.forEach((history) => {
    const dateStr = history.completedAt.toLocaleDateString('th-TH');
    let label = dateStr;
    
    if (dateStr === today) {
      label = 'วันนี้';
    } else if (dateStr === yesterday) {
      label = 'เมื่อวาน';
    }

    if (!grouped[label]) {
      grouped[label] = [];
    }
    grouped[label].push({
      id: history.id,
      title: history.title,
      completedAt: history.completedAt,
    });
  });

  return (
    <main>
      <div className="glass-card" style={{ maxWidth: '600px', width: '90vw' }}>
        <div className="header-container">
          <h1 className="title" style={{ marginBottom: 0 }}>History</h1>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <button className="logout-btn" style={{ background: 'rgba(255, 255, 255, 0.1)' }}>Back to Tasks</button>
          </Link>
        </div>

        {Object.keys(grouped).length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>ไม่มีประวัติการทำ To Do List</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {Object.keys(grouped).map(dateLabel => (
              <div key={dateLabel}>
                <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.75rem', fontSize: '1.1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.25rem' }}>
                  {dateLabel}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {grouped[dateLabel].map(todo => (
                    <div key={todo.id} className="todo-item" style={{ marginBottom: 0, opacity: 0.8 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" style={{ minWidth: '20px' }}>
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      <div style={{ flexGrow: 1, marginLeft: '1rem', display: 'flex', flexDirection: 'column' }}>
                        <span className="todo-text" style={{ marginLeft: 0, textDecoration: 'none', color: 'var(--text-primary)' }}>{todo.title}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          เสร็จเมื่อ: {todo.completedAt.toLocaleTimeString('th-TH', { timeStyle: 'short' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
