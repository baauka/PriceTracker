import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await prisma.diaryEntry.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting diary entry:', error);
    return NextResponse.json(
      { error: 'Не удалось удалить запись' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { content } = body;

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: 'Заполните описание' },
        { status: 400 }
      );
    }

    const entry = await prisma.diaryEntry.update({
      where: { id },
      data: {
        content: content.trim(),
      },
    });

    return NextResponse.json(entry);
  } catch (error: any) {
    console.error('Error updating diary entry:', error);
    return NextResponse.json(
      { error: 'Не удалось обновить запись' },
      { status: 500 }
    );
  }
}

