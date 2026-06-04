import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { completed, title } = await req.json();

    const todo = await db.todo.findUnique({ where: { id } });
    if (!todo || todo.userId !== session.userId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const updatedTodo = await db.todo.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(completed !== undefined && { completed }),
      },
    });

    if (completed === true) {
      // Delete old history if toggled multiple times
      await db.history.deleteMany({ where: { todoId: id } });
      await db.history.create({
        data: {
          title: updatedTodo.title,
          todoId: id,
          userId: session.userId as string,
        }
      });
    } else if (completed === false) {
      // If unchecked, remove from history
      await db.history.deleteMany({ where: { todoId: id } });
    }

    return NextResponse.json(updatedTodo, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const todo = await db.todo.findUnique({ where: { id } });
    if (!todo || todo.userId !== session.userId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await db.todo.delete({ where: { id } });

    return NextResponse.json({ message: 'Deleted successfully' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
