import { prisma } from '../../config/prisma.js';
import ApiError from '../../utils/ApiError.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';

const userSelect = {
  id: true, email: true, name: true,
  role: true, status: true,
  createdAt: true, updatedAt: true,
};

export const getAllUsers = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({ skip, take: limit, select: userSelect, orderBy: { createdAt: 'desc' } }),
    prisma.user.count(),
  ]);

  return { users, meta: buildPaginationMeta(page, limit, total) };
};

export const getUserById = async (id) => {
  const user = await prisma.user.findUnique({ where: { id }, select: userSelect });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

export const updateUserRole = async (id, role) => {
  await getUserById(id); // throws 404 if not found
  return prisma.user.update({
    where: { id },
    data: { role },
    select: userSelect,
  });
};

export const updateUserStatus = async (id, status) => {
  await getUserById(id);
  return prisma.user.update({
    where: { id },
    data: { status },
    select: userSelect,
  });
};

export const deleteUser = async (id) => {
  await getUserById(id);
  await prisma.user.delete({ where: { id } });
};
