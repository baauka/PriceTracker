import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    let where: any = {};
    
    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }

    const spendings = await prisma.spending.findMany({
      where,
      include: {
        category: true,
      },
    });

    // Group by category
    const categoryStats = spendings.reduce((acc: any, spending) => {
      const categoryName = spending.category.name;
      if (!acc[categoryName]) {
        acc[categoryName] = {
          name: categoryName,
          color: spending.category.color,
          total: 0,
          count: 0,
        };
      }
      acc[categoryName].total += spending.amount;
      acc[categoryName].count += 1;
      return acc;
    }, {});

    const total = spendings.reduce((sum, spending) => sum + spending.amount, 0);

    return NextResponse.json({
      total,
      byCategory: Object.values(categoryStats),
      spendings,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}

