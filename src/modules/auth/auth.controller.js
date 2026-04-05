import { register, login } from './auth.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export const registerHandler = async (req, res, next) => {
  try {
    const user = await register(req.body);
    sendSuccess(res, { user }, 201);
  } catch (err) {
    next(err);
  }
};

export const loginHandler = async (req, res, next) => {
  try {
    const result = await login(req.body);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};
