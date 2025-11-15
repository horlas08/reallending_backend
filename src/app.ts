import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import passport from 'passport';
import httpStatus from 'http-status';
import config from './config/config';
import morgan from './config/morgan';
import xss from './middlewares/xss';
import { jwtStrategy } from './config/passport';
import { authLimiter } from './middlewares/rateLimiter';
import routes from './routes/v1';
import { errorConverter, errorHandler } from './middlewares/error';
import cron from 'node-cron';
import { recalculateOverdueAndPenalties } from './services/overdue.service';
import { runRecurringCharges } from './services/recurring.service';
import { setCronLastRun } from './services/health.service';

import ApiError from "./utils/ApiError";

const app = express();


const start = async () => {

  if (config.env !== 'test') {
    app.use(morgan.successHandler);
    app.use(morgan.errorHandler);
  }
  // set security HTTP headers
  app.use(helmet());

// parse json request body
  app.use(express.json());

// parse urlencoded request body
  app.use(express.urlencoded({ extended: true }));

// sanitize request data
  app.use(xss());

// gzip compression
  app.use(compression());

// enable cors
  app.use(cors());

// jwt authentication
  app.use(passport.initialize());
  passport.use('jwt', jwtStrategy);

// limit repeated failed requests to auth endpoints
  if (config.env === 'production') {
    app.use('/v1/auth', authLimiter);
  }

// v1 api routes
  app.use('/v1', routes);



// send back a 404 error for any unknown api request
  app.use((req, res, next) => {
    next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
  });

// convert error to ApiError, if needed
  app.use(errorConverter);

// handle error
  app.use(errorHandler);

  // Cron jobs (simple in-process scheduler)
  // Overdue/penalties: every day at 02:00
  cron.schedule('0 2 * * *', async () => {
    try {
      const res = await recalculateOverdueAndPenalties();
      setCronLastRun('recalc-overdue');
      // eslint-disable-next-line no-console
      console.log('[cron] recalc-overdue done:', res);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[cron] recalc-overdue error:', e);
    }
  });

  // Recurring charges: every hour at minute 5
  cron.schedule('5 * * * *', async () => {
    try {
      const res = await runRecurringCharges();
      setCronLastRun('run-recurring');
      // eslint-disable-next-line no-console
      console.log('[cron] run-recurring done:', res);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[cron] run-recurring error:', e);
    }
  });

}

start()



export default app;
