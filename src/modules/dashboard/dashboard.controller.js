import * as dashService from './dashboard.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export const summary = async (req, res, next) => {
  try {
    const data = await dashService.getSummary();
    sendSuccess(res, data);
  } catch (err) { next(err); }
};

export const categories = async (req, res, next) => {
  try {
    const data = await dashService.getCategoryBreakdown();
    sendSuccess(res, { breakdown: data });
  } catch (err) { next(err); }
};

export const recent = async (req, res, next) => {
  try {
    const limit   = parseInt(req.query.limit) || 10;
    const records = await dashService.getRecentActivity(limit);
    sendSuccess(res, { records });
  } catch (err) { next(err); }
};

export const trends = async (req, res, next) => {
  try {
    const data = await dashService.getMonthlyTrend(req.query.year);
    sendSuccess(res, { year: req.query.year || new Date().getFullYear(), trend: data });
  } catch (err) { next(err); }
};
