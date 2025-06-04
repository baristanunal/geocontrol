import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { isValid, parseISO } from "date-fns";

export function findOrThrowNotFound<T>(
  array: T[],
  predicate: (item: T) => boolean,
  errorMessage: string
): T {
  const item = array.find(predicate);
  if (!item) {
    throw new NotFoundError(errorMessage);
  }
  return item;
}

export function throwConflictIfFound<T>(
  array: T[],
  predicate: (item: T) => boolean,
  errorMessage: string
): void {
  if (array.find(predicate)) {
    throw new ConflictError(errorMessage);
  }
}

export function parseISODateParamToUTC(param: unknown): Date | undefined {
  if (typeof param !== "string") return undefined;
  const date = parseISO(decodeURIComponent(param));
  return isValid(date) ? new Date(date.getTime()) : undefined;
}

import { Router, RequestHandler } from "express";

type Method = "get" | "post" | "put" | "patch" | "delete";

type RouteHandlers = {
  [method in Method]?: RequestHandler[];
};

export function registerRoute(router: Router, path: string, handlers: RouteHandlers) {
  const allowedMethods = Object.keys(handlers).map(m => m.toUpperCase()).join(", ");

  for (const method in handlers) {
    const lowerMethod = method.toLowerCase() as Method;
    router[lowerMethod](path, ...(handlers[lowerMethod] ?? []));
  }

  // Catch-all for undefined methods
  router.all(path, (req, res, next) => {
    if (!(req.method.toLowerCase() in handlers)) {
      res.set("Allow", allowedMethods).status(405).send("Method Not Allowed");
    } else {
      next();
    }
  });
}
