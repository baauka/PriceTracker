import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get('date');

    let where: any = {};
    
    if (date) {
      const targetDate = new Date(date);
      const startDate = new Date(targetDate);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(targetDate);
      endDate.setHours(23, 59, 59, 999);
      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }

    const entries = await prisma.diaryEntry.findMany({
      where,
      orderBy: {
        date: 'desc',
      },
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error('Error fetching diary entries:', error);
    return NextResponse.json(
      { error: 'Не удалось загрузить записи' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, date } = body;

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: 'Заполните описание' },
        { status: 400 }
      );
    }

    // Create date - if date provided, use it with current Kazakhstan time
    // Otherwise use current time (stored as UTC in database)
    let entryDate: Date;
    if (date) {
      // Get current time in Kazakhstan timezone
      const now = new Date();
      const kzTimeStr = now.toLocaleString('en-US', { timeZone: 'Asia/Almaty' });
      const kzDate = new Date(kzTimeStr);
      const hours = kzDate.getHours();
      const minutes = kzDate.getMinutes();
      const seconds = kzDate.getSeconds();
      
      // Create date with Kazakhstan time but interpret as UTC for storage
      // This way when we add 6 hours on display, we get correct time
      entryDate = new Date(`${date}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}Z`);
      // Subtract 6 hours to compensate for timezone difference
      entryDate = new Date(entryDate.getTime() - (6 * 60 * 60 * 1000));
    } else {
      entryDate = new Date();
    }

    const entry = await prisma.diaryEntry.create({
      data: {
        content: content.trim(),
        date: entryDate,
      },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error: any) {
    console.error('Error creating diary entry:', error);
    console.error('Prisma client:', prisma);
    console.error('DiaryEntry available:', typeof prisma.diaryEntry);
    
    // Check if DiaryEntry model exists
    if (!prisma.diaryEntry) {
      return NextResponse.json(
        { 
          error: 'Модель DiaryEntry не найдена. Перезапустите сервер разработки.',
          details: 'Prisma Client needs to be regenerated'
        },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { 
        error: error.message || 'Не удалось добавить запись',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

