import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import TodoList from '@/components/TodoList';

export default async function Home() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  const todos = await db.todo.findMany({
    where: { userId: session.userId as string },
    orderBy: { createdAt: 'desc' },
  });

  const formattedTodos = todos.map(todo => ({
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    createdAt: todo.createdAt.toISOString()
  }));

  return (
    <main>
      <TodoList initialTodos={formattedTodos} />
    </main>
  );
}
