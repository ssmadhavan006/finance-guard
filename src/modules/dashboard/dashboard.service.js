import { prisma } from '../../config/prisma.js';
const baseWhere = { deletedAt: null };

export const getSummary = async () => {
  const [incomeAgg, expenseAgg] = await prisma.$transaction([
    prisma.financialRecord.aggregate({
      where: { ...baseWhere, type: 'INCOME' },
      _sum: { amount: true },
    }),
    prisma.financialRecord.aggregate({
      where: { ...baseWhere, type: 'EXPENSE' },
      _sum: { amount: true },
    }),
  ]);

  const totalIncome   = Number(incomeAgg._sum.amount  ?? 0);
  const totalExpenses = Number(expenseAgg._sum.amount ?? 0);
  const netBalance    = totalIncome - totalExpenses;

  return {
    totalIncome:   parseFloat(totalIncome.toFixed(2)),
    totalExpenses: parseFloat(totalExpenses.toFixed(2)),
    netBalance:    parseFloat(netBalance.toFixed(2)),
  };
};

export const getCategoryBreakdown = async () => {
  const results = await prisma.financialRecord.groupBy({
    by: ['category', 'type'],
    where: baseWhere,
    _sum: { amount: true },
    orderBy: { _sum: { amount: 'desc' } },
  });

  return results.map((r) => ({
    category: r.category,
    type:     r.type,
    total:    parseFloat(r._sum.amount?.toFixed(2) ?? '0'),
  }));
};

export const getRecentActivity = async (limit = 10) => {
  return prisma.financialRecord.findMany({
    where: baseWhere,
    take: Math.min(50, limit),
    orderBy: { createdAt: 'desc' },
    include: { createdBy: { select: { id: true, name: true } } },
  });
};

export const getMonthlyTrend = async (year) => {
  const targetYear = parseInt(year) || new Date().getFullYear();
  const startDate  = new Date(`${targetYear}-01-01T00:00:00.000Z`);
  const endDate    = new Date(`${targetYear}-12-31T23:59:59.999Z`);

  const records = await prisma.financialRecord.findMany({
    where: { ...baseWhere, date: { gte: startDate, lte: endDate } },
    select: { amount: true, type: true, date: true },
  });

  // Build a map of month → { income, expense }
  const monthly = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    monthName: new Date(targetYear, i, 1).toLocaleString('default', { month: 'short' }),
    income: 0,
    expense: 0,
  }));

  records.forEach((r) => {
    const monthIndex = new Date(r.date).getMonth(); // 0-indexed
    const amount = parseFloat(r.amount.toString());
    if (r.type === 'INCOME')  monthly[monthIndex].income  += amount;
    if (r.type === 'EXPENSE') monthly[monthIndex].expense += amount;
  });

  return monthly.map((m) => ({
    ...m,
    income:  parseFloat(m.income.toFixed(2)),
    expense: parseFloat(m.expense.toFixed(2)),
    net:     parseFloat((m.income - m.expense).toFixed(2)),
  }));
};
