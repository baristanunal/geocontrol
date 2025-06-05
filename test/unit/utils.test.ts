import express, { Request, Response } from 'express';
import request from 'supertest';
import { registerRoute, parseISODateParamToUTC } from '@utils';

describe('registerRoute', () => {
    it('should call next when method is allowed and handler passes', async () => {
      const app = express();
      const router = express.Router();
  
      const customMiddleware = jest.fn((req, res, next) => next());
  
      registerRoute(router, '/test', { get: [customMiddleware] });
  
      router.get('/test', (req, res) => {
        res.send('REACHED');
      });
  
      app.use(router);
  
      const res = await request(app).get('/test');
  
      expect(res.status).toBe(200);
      expect(res.text).toBe('REACHED');
      expect(customMiddleware).toHaveBeenCalled();
    });
  }
);
  
describe('registerRoute - full coverage', () => {
    it('should register a GET handler dynamically and invoke it', async () => {
      const app = express();
      const router = express.Router();
  
      const middleware = jest.fn((req, res, next) => next());
      const handler = jest.fn((req, res) => res.send('DONE'));
  
      registerRoute(router, '/dynamic', {
        get: [middleware, handler],
      });
  
      app.use(router);
  
      const res = await request(app).get('/dynamic');
  
      expect(res.status).toBe(200);
      expect(res.text).toBe('DONE');
      expect(middleware).toHaveBeenCalled();
      expect(handler).toHaveBeenCalled();
    });
    
    it('should respond with 405 if method is not allowed', async () => {
        const app = express();
        const router = express.Router();
    
        registerRoute(router, '/invalid-method', {
            get: [(req: Request, res: Response): void => {
              res.send('GET OK');
            }],
        });
              
        app.use(router);
    
        const res = await request(app).post('/invalid-method'); // POST is not in handlers
        expect(res.status).toBe(405);
        expect(res.text).toBe('Method Not Allowed');
      });
      
      it('should not fail if method handler is explicitly undefined', async () => {
        const app = express();
        const router = express.Router();
      
        // Registering a method with `undefined` handlers to trigger the fallback
        registerRoute(router, '/null-handler', {
          get: undefined,
        });
      
        router.get('/null-handler', (req, res) => {
          res.send('OK');
        });
      
        app.use(router);
      
        const res = await request(app).get('/null-handler');
        expect(res.status).toBe(200);
        expect(res.text).toBe('OK');
      });
             
  });
  
  describe('parseISODateParamToUTC', () => {
    it('should return undefined if param is not a string', () => {
      expect(parseISODateParamToUTC(123)).toBeUndefined();
      expect(parseISODateParamToUTC(null)).toBeUndefined();
      expect(parseISODateParamToUTC({})).toBeUndefined();
    });
  
    it('should return a valid Date if param is a valid ISO string', () => {
      const dateStr = '2023-01-01T12%3A00%3A00.000Z'; // encoded colon
      const result = parseISODateParamToUTC(dateStr);
      expect(result).toBeInstanceOf(Date);
      expect(result?.toISOString()).toBe('2023-01-01T12:00:00.000Z');
    });
  
    it('should return undefined for invalid ISO string', () => {
      const result = parseISODateParamToUTC('invalid-date');
      expect(result).toBeUndefined();
    });
  });
  