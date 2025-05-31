import AppError from "@models/errors/AppError";
import { parseISODateParamToUTC } from "@utils";
import { isValid } from "date-fns";
import { Request, Response, NextFunction } from "express";

export function validateMeasurementRequest(req: Request, res: Response, next: NextFunction) {
  const measurements = req.body;
  if (!Array.isArray(measurements)) {
    return next(new AppError("Request body must be an array of measurements", 400));
  }
  for (const measurement of measurements) {
    if (typeof measurement.value !== "number" || isNaN(measurement.value)) {
      return next(new AppError("'value' is required and must be a number", 400));
    }
    if (measurement.createdAt && isNaN(Date.parse(measurement.createdAt))) {
      return next(new AppError("'createdAt' must be a valid date if provided", 400));
    }
  }
  next();
}

export function validateUserRequest(req: Request, res: Response, next: NextFunction) {
  const { username, password, type } = req.body;
  if (!username || !password || !type) {
    return next(new AppError("'username', 'password', and 'type' are required", 400));
  }
  next();
}

export function validateGetMeasurementByNetworkRequest(req: Request, res: Response, next: NextFunction) {
  const { networkCode } = req.params;
  const queryParams = req.query;
  const startDate: string | undefined = queryParams.startDate as string | undefined;
  const endDate: string | undefined = queryParams.endDate as string | undefined;
  if (!networkCode) {
    return next(new AppError("'networkCode' is required", 400));
  }
  // use parseISODateParamToUTC to validate startDate and endDate
  const startDateUTC = parseISODateParamToUTC(startDate);
  const endDateUTC = parseISODateParamToUTC(endDate);

  if (startDate && !isValid(startDateUTC)) {
    return next(new AppError("'startDate' must match format 'date-time'", 400));
  }
  if (endDate && !isValid(endDateUTC)) {
    return next(new AppError("'endDate' must match format 'date-time' ", 400));
  }

  if (startDateUTC && endDateUTC && startDateUTC > endDateUTC) {
    return next(new AppError("'startDate' must be before 'endDate'", 400));
  }
  next();
}