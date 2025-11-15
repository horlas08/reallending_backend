import express from 'express';
import authRoute from './auth.route';
import userRoute from './user.route';
import docsRoute from './docs.route';
import config from '../../config/config';
import loanProductRoute from './loanProduct.route';
import kycRoute from './kyc.route';
import creditReportRoute from './creditReport.route';
import employerRoute from './employer.route';
import transactionRoute from './transaction.route';
import paystackRoute from './paystack.route';
import loanRoute from './loan.route';
import creditReportAdminRoute from './creditReportAdmin.route';
import payrollRoute from './payroll.route';
import loanAdminRoute from './loanAdmin.route';
import healthRoute from './health.route';
import repaymentPeriodRoute from './repaymentPeriod.route';
import bankAccountRoute from './bankAccount.route';
import walletRoute from './wallet.route';
import securityRoute from './security.route';
import profileRoute from './profile.route';
import supportTicketRoute from './supportTicket.route';

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: authRoute
  },
  {
    path: '/users',
    route: userRoute
  },
  {
    path: '/loan-products',
    route: loanProductRoute
  },
  {
    path: '/kyc',
    route: kycRoute
  },
  {
    path: '/credit-reports',
    route: creditReportRoute
  },
  {
    path: '/employers',
    route: employerRoute
  },
  {
    path: '/transactions',
    route: transactionRoute
  },
  {
    path: '/repayment-periods',
    route: repaymentPeriodRoute
  },
  {
    path: '/bank-account',
    route: bankAccountRoute
  },
  {
    path: '/wallet',
    route: walletRoute
  },
  {
    path: '/security',
    route: securityRoute
  },
  {
    path: '/profile',
    route: profileRoute
  },
  {
    path: '/support-tickets',
    route: supportTicketRoute
  },
  {
    path: '/paystack',
    route: paystackRoute
  },
  {
    path: '/loans',
    route: loanRoute
  },
  {
    path: '/credit-reports-admin',
    route: creditReportAdminRoute
  },
  {
    path: '/payroll',
    route: payrollRoute
  },
  {
    path: '/loans-admin',
    route: loanAdminRoute
  },
  {
    path: '/health',
    route: healthRoute
  }
];

const devRoutes = [
  // routes available only in development mode
  {
    path: '/docs',
    route: docsRoute
  }
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

/* istanbul ignore next */
if (config.env === 'development') {
  devRoutes.forEach((route) => {
    router.use(route.path, route.route);
  });
}

export default router;
