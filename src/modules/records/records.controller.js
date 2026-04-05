import * as recordService from './records.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export const create = async (req, res, next) => {
  try {
    const record = await recordService.createRecord(req.body, req.user.id);
    sendSuccess(res, { record }, 201);
  } catch (err) { next(err); }
};

export const getAll = async (req, res, next) => {
  try {
    const result = await recordService.getRecords(req.query);
    sendSuccess(res, result);
  } catch (err) { next(err); }
};

export const getOne = async (req, res, next) => {
  try {
    const record = await recordService.getRecordById(req.params.id);
    sendSuccess(res, { record });
  } catch (err) { next(err); }
};

export const update = async (req, res, next) => {
  try {
    const record = await recordService.updateRecord(
      req.params.id, req.user.id, req.body, req.user.role
    );
    sendSuccess(res, { record });
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await recordService.softDeleteRecord(req.params.id, req.user.id, req.user.role);
    sendSuccess(res, { message: 'Record deleted' });
  } catch (err) { next(err); }
};
