import {
    validateMeasurementRequest,
    validateUserRequest,
    validateGetMeasurementByNetworkRequest,
    validateRequest,
    validateDateQueryParams
  } from '@middlewares/validationMiddleware';
  import AppError from '@models/errors/AppError';
  import { plainToInstance } from 'class-transformer';
  import { validate as classValidate } from 'class-validator';
  
  jest.mock('class-validator', () => ({
    validate: jest.fn()
  }));
  
  describe('validateMeasurementRequest', () => {
    const next = jest.fn();
  
    it('should pass with valid measurements', () => {
      const req: any = {
        body: [{ value: 10 }]
      };
      validateMeasurementRequest(req, {} as any, next);
      expect(next).toHaveBeenCalledWith();
    });
  
    it('should fail if body is not an array', () => {
      const req: any = { body: {} };
      const next = jest.fn();
      validateMeasurementRequest(req, {} as any, next);
      expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    });
  
    it('should fail if value is not a number', () => {
      const req: any = { body: [{ value: 'abc' }] };
      const next = jest.fn();
      validateMeasurementRequest(req, {} as any, next);
      expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    });
  
    it('should fail if createdAt is invalid', () => {
      const req: any = { body: [{ value: 1, createdAt: 'invalid-date' }] };
      const next = jest.fn();
      validateMeasurementRequest(req, {} as any, next);
      expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    });
  });
  
  describe('validateUserRequest', () => {
    const next = jest.fn();
  
    it('should pass with valid user', () => {
      const req: any = {
        body: { username: 'test', password: 'test', type: 'admin' }
      };
      validateUserRequest(req, {} as any, next);
      expect(next).toHaveBeenCalledWith();
    });
  
    it('should fail if any field is missing', () => {
      const req: any = {
        body: { username: 'test', password: '' }
      };
      const next = jest.fn();
      validateUserRequest(req, {} as any, next);
      expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    });
  });
  
  describe('validateGetMeasurementByNetworkRequest', () => {
    const next = jest.fn();
  
    it('should fail if networkCode is missing', () => {
      const req: any = { params: {}, query: {} };
      validateGetMeasurementByNetworkRequest(req, {} as any, next);
      expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    });
  
    it('should fail if startDate is invalid', () => {
      const req: any = {
        params: { networkCode: 'net1' },
        query: { startDate: 'invalid' }
      };
      validateGetMeasurementByNetworkRequest(req, {} as any, next);
      expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    });
  
    it('should fail if endDate is invalid', () => {
      const req: any = {
        params: { networkCode: 'net1' },
        query: { endDate: 'invalid' }
      };
      validateGetMeasurementByNetworkRequest(req, {} as any, next);
      expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
    });
  
    it('should pass if all inputs valid', () => {
      const req: any = {
        params: { networkCode: 'net1' },
        query: {
          startDate: '2024-01-01T00:00:00.000Z',
          endDate: '2024-02-01T00:00:00.000Z'
        }
      };
      const next = jest.fn();
      validateGetMeasurementByNetworkRequest(req, {} as any, next);
      expect(next).toHaveBeenCalledWith();
    });
  });
  
  describe('validateRequest', () => {
    class DummyDTO {
      username?: string;
    }
  
    const res: any = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  
    const next = jest.fn();
  
    it('should call next if validation passes', async () => {
      (classValidate as jest.Mock).mockResolvedValue([]);
      const req: any = { body: { username: 'test' } };
      const middleware = validateRequest(DummyDTO);
      await middleware(req, res, next);
      expect(next).toHaveBeenCalledWith();
    });
  
    it('should return 400 if validation fails', async () => {
      (classValidate as jest.Mock).mockResolvedValue([
        { property: 'username', constraints: { isString: 'username must be string' } }
      ]);
      const req: any = { body: {} };
      const middleware = validateRequest(DummyDTO);
      await middleware(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Validation failed",
        errors: [
          { property: 'username', constraints: { isString: 'username must be string' } }
        ]
      });
    });
  });
  
  describe("validateDateQueryParams middleware", () => {
    it("calls next if startDate and endDate are strings or undefined", () => {
      const req = { query: { startDate: "2024-01-01", endDate: "2024-01-02" } } as any;
      const res = {} as any;
      const next = jest.fn();
  
      validateDateQueryParams(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  
    it("returns 400 if startDate is an array", () => {
      const req = { query: { startDate: ["a", "b"] } } as any;
      const json = jest.fn();
      const status = jest.fn(() => ({ json }));
      const res = { status } as any;
      const next = jest.fn();
  
      validateDateQueryParams(req, res, next);
      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({ message: "startDate and endDate must be single string values" });
      expect(next).not.toHaveBeenCalled();
    });
  
    it("returns 400 if endDate is an array", () => {
      const req = { query: { endDate: ["a", "b"] } } as any;
      const json = jest.fn();
      const status = jest.fn(() => ({ json }));
      const res = { status } as any;
      const next = jest.fn();
  
      validateDateQueryParams(req, res, next);
      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({ message: "startDate and endDate must be single string values" });
      expect(next).not.toHaveBeenCalled();
    });
  });