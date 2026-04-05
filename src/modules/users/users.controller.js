import * as userService from './users.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import ApiError from '../../utils/ApiError.js';

export const getAll = async (req, res, next) => {
  try {
    const result = await userService.getAllUsers(req.query);
    sendSuccess(res, result);
  } catch (err) { next(err); }
};

export const getById = async (req, res, next) => {
  try {
    // Allow fetching own profile, or admin can fetch any
    if (req.user.id !== req.params.id && req.user.role !== 'ADMIN') {
      return next(new ApiError(403, 'Forbidden'));
    }
    const user = await userService.getUserById(req.params.id);
    sendSuccess(res, { user });
  } catch (err) { next(err); }
};

export const updateRole = async (req, res, next) => {
  try {
    const user = await userService.updateUserRole(req.params.id, req.body.role);
    sendSuccess(res, { user });
  } catch (err) { next(err); }
};

export const updateStatus = async (req, res, next) => {
  try {
    const user = await userService.updateUserStatus(req.params.id, req.body.status);
    sendSuccess(res, { user });
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id);
    sendSuccess(res, { message: 'User deleted' });
  } catch (err) { next(err); }
};
