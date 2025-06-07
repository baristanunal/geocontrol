import AppError from "@models/errors/AppError";
import { parseISODateParamToUTC } from "@utils";
import { isValid } from "date-fns";
import { Request, Response, NextFunction } from "express";
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';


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

  // if (startDateUTC && endDateUTC && startDateUTC > endDateUTC) {
  //   return next(new AppError("'startDate' must be before 'endDate'", 400));
  // }
  next();
}


export function validateRequest(dtoClass: any) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const dtoObject = plainToInstance(dtoClass, req.body);
    const errors = await validate(dtoObject, {
      whitelist: true,
      forbidNonWhitelisted: true,
      skipMissingProperties: true, // for PATCH: allow partials
    });

    if (errors.length > 0) {
      const messages = errors.map(err => ({
        property: err.property,
        constraints: err.constraints,
      }));
      res.status(400).json({
        message: "Validation failed",
        errors: messages,
      });
      return;
    }

    next();
  };
}

export function validateDateQueryParams(req: Request, res: Response, next: NextFunction) {
  const { startDate, endDate } = req.query;
  if (
    (startDate !== undefined && typeof startDate !== "string") ||
    (endDate !== undefined && typeof endDate !== "string")
  ) {
    res.status(400).json({
      message: "startDate and endDate must be single string values",
    });
    return;
  }
  next();
}