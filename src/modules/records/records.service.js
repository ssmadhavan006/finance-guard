import { prisma } from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';

const baseWhere = { deletedAt: null }; // always exclude soft-deleted records

export const createRecord = async (data, userId) => {
  return prisma.financialRecord.create({
    data: { ...data, createdById: userId },
    include: { createdBy: { select: { id: true, name: true, email: true } } },
  });
};

export const getRecords = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);

  // Build dynamic filter from query params
  const where = { ...baseWhere };
  if (query.type)     where.type     = query.type;
  if (query.category) where.category = { contains: query.category, mode: 'insensitive' };
  if (query.from || query.to) {
    where.date = {};
    if (query.from) where.date.gte = new Date(query.from);
    if (query.to)   where.date.lte = new Date(query.to);
  }

  const [records, total] = await prisma.$transaction([
    prisma.financialRecord.findMany({
      where, skip, take: limit,
      orderBy: { date: 'desc' },
      include: { createdBy: { select: { id: true, name: true } } },
    }),
    prisma.financialRecord.count({ where }),
  ]);

  return { records, meta: buildPaginationMeta(page, limit, total) };
};

export const getRecordById = async (id) => {
  const record = await prisma.financialRecord.findFirst({
    where: { id, ...baseWhere },
    include: { createdBy: { select: { id: true, name: true, email: true } } },
  });
  if (!record) throw new ApiError(404, 'Record not found');
  return record;
};

export const updateRecord = async (id, userId, data, userRole) => {
  const record = await getRecordById(id);

  // Only the creator or an ADMIN can update
  if (record.createdById !== userId && userRole !== 'ADMIN') {
    throw new ApiError(403, 'You can only update records you created');
  }

  return prisma.financialRecord.update({
    where: { id },
    data,
    include: { createdBy: { select: { id: true, name: true } } },
  });
};

export const softDeleteRecord = async (id, userId, userRole) => {
  const record = await getRecordById(id);

  if (record.createdById !== userId && userRole !== 'ADMIN') {
    throw new ApiError(403, 'You can only delete records you created');
  }

  await prisma.financialRecord.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
};
