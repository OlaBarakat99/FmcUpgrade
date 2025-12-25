import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'pay-order-commissions',
    loadChildren: () =>
      import('./pay-order-commissions/pay-order-commissions.module').then(
        (m) => m.PayOrderCommissionsModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PAY_ORDER_COMMISSIONS_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PAY_ORDER_COMMISSIONS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'funding-disbursement',
    loadChildren: () =>
      import('./funding-disbursement/funding-disbursement.module').then(
        (m) => m.FundingDisbursementModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_FUNDING_DISBURSEMENT_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_FUNDING_DISBURSEMENT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'funding-branch-disbursement',
    loadChildren: () =>
      import('./funding-branch-disbursment/funding-branch-disbursment.module').then(
        (m) => m.FundingBranchDisbursmentModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_DISBURSEMENT_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_DISBURSEMENT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'group-disbursement',
    loadChildren: () =>
      import('./group-disbursement/group-disbursement.module').then(
        (m) => m.GroupDisbursementModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.GROUP_FUND_CREATE_DEBT_ITEM,
      permissions: {
        only: [FusionAppScreens.GROUP_FUND_CREATE_DEBT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'premium-collection',
    loadChildren: () =>
      import('./premium-collection/premium-collection.module').then(
        (m) => m.PremiumCollectionModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PREMIUM_COLLECTION_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PREMIUM_COLLECTION_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'funding-close',
    loadChildren: () =>
      import('./funding-close/funding-close.module').then(
        (m) => m.FundingCloseModule
      ),
      canLoad:[NgxPermissionsGuard],
    
      data : {
        screenName: FusionAppScreens.FUNDING_CLOSE_FUND_FULLPAYMENT_ITEM,
        permissions : {
          only : [FusionAppScreens.FUNDING_CLOSE_FUND_FULLPAYMENT_ITEM],
          redirectTo: '/dashboard',
        },
      }
  },
  {
    path: 'premium-collection-from-file',
    loadChildren: () =>
      import('./premium-collection-from-file/premium-collection-from-file.module').then(
        (m) => m.PremiumCollectionFromFileModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PREMIUM_COLLECTION_FILE_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PREMIUM_COLLECTION_FILE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'clearance-payment',
    loadChildren: () =>
      import('./clearance-payment/clearance-payment.module').then(
        (m) => m.ClearancePaymentModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_CLEARANCE_PAYMENT_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_CLEARANCE_PAYMENT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'early-payment',
    loadChildren: () =>
      import('./early-payment/early-payment.module').then((m) => m.EarlyPaymentModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_EARLY_PAYMENT_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_EARLY_PAYMENT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'cancel-funding-disbursement',
    loadChildren: () =>
      import('./cancel-funding-disbursement/cancel-funding-disbursement.module').then(
        (m) => m.CancelFundingDisbursementModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_CANCEL_FUNDING_DISBURSEMENT_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_CANCEL_FUNDING_DISBURSEMENT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'postpone-premiums',
    loadChildren: () =>
      import('./postpone-premiums/postpone-premiums.module').then(
        (m) => m.PostponePremiumModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_POSTPONE_PREMIUMS_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_POSTPONE_PREMIUMS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'reschedule',
    loadChildren: () =>
      import('./reschedule/reschedule.module').then((m) => m.RescheduleModule),
    canLoad: [NgxPermissionsGuard],
    // data: {
    //   screenName: FusionAppScreens.SERVICE_TRANS_RESCHDULE_ITEM,
    //   permissions: {
    //     only: [FusionAppScreens.SERVICE_TRANS_RESCHDULE_ITEM],
    //     redirectTo: '/dashboard',
    //   },
    // },
  },
  {
    path: 'updateGroupLending',
    loadChildren: () =>
      import('./group-lending/group-lending.module').then((m) => m.GroupLendingModule),
    canLoad: [NgxPermissionsGuard],
    // data: {
    //   screenName: FusionAppScreens.SERVICE_TRANS_RESCHDULE_ITEM,
    //   permissions: {
    //     only: [FusionAppScreens.SERVICE_TRANS_RESCHDULE_ITEM],
    //     redirectTo: '/dashboard',
    //   },
    // },
  },
  {
    path: 'updateGroupLending',
    loadChildren: () =>
      import('./group-lending/group-lending.module').then((m) => m.GroupLendingModule),
    canLoad: [NgxPermissionsGuard],
    // data: {
    //   screenName: FusionAppScreens.SERVICE_TRANS_RESCHDULE_ITEM,
    //   permissions: {
    //     only: [FusionAppScreens.SERVICE_TRANS_RESCHDULE_ITEM],
    //     redirectTo: '/dashboard',
    //   },
    // },
  },
  {
    path: 'funding-download-docs',
    loadChildren: () =>
      import('./funding-download-docs/funding-download-docs.module').then(
        (m) => m.FundingDownloadDocsModule
      ),
    canLoad: [NgxPermissionsGuard],
    // data: {
    //   screenName: FusionAppScreens.FUNDING_DOWNLOAD_DOCS_ITEM,
    //   permissions: {
    //     only: [FusionAppScreens.FUNDING_DOWNLOAD_DOCS_ITEM],
    //     redirectTo: '/dashboard',
    //   },
    // },
  },
  {
    path: 'funding-personal-service-query',
    loadChildren: () =>
      import('./funding-service-query/funding-service-query.module').then(
        (m) => m.FundingServiceQueryModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_QUERY_SERVICE_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_QUERY_SERVICE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'merge-services',
    loadChildren: () =>
      import('./merge-services/merge-services.module').then((m) => m.MergeServicesModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_MERGE_SERVICE_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_MERGE_SERVICE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'disbursement-payments',
    loadChildren: () =>
      import('./disbursement-payments/disbursment-payments.module').then(
        (m) => m.DisbursmentPaymentsModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_DISBURSEMENT_SEGMENTATION_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_DISBURSEMENT_SEGMENTATION_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'update-funding-segmentation',
    loadChildren: () =>
      import('./update-fund-segmentation/update-fund-segmentation.module').then(
        (m) => m.UpdateFundSegmentationModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.UPDATE_FUND_SEGMENTATION_ITEM,
      permissions: {
        only: [FusionAppScreens.UPDATE_FUND_SEGMENTATION_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'insurance-booking-item',
    loadChildren: () =>
      import('./booking-insurance/booking-insurance.module').then(
        (m) => m.BookingInsuranceModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.INSURANCE_BOOKING_ITEM,
      permissions: {
        only: [FusionAppScreens.INSURANCE_BOOKING_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'cancel-insurance-booking-item',
    loadChildren: () =>
      import('./cancel-booking-insurance/cancel-booking-insurance.module').then(
        (m) => m.CancelBookingInsuranceModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.INSURANCE_CANCEL_BOOKING_ITEM,
      permissions: {
        only: [FusionAppScreens.INSURANCE_CANCEL_BOOKING_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'clearance-branch-printing-item',
    loadChildren: () =>
      import('./clearance-branch-printing-item/clearance-branch-printing.module').then(
        (m) => m.ClearanceBranchPrintingModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.CLEARANCE_PRINT_BRANCH_ITEM,
      permissions: {
        only: [FusionAppScreens.CLEARANCE_PRINT_BRANCH_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'clearance-customer-exception-item',
    loadChildren: () =>
      import('./clearance-customer-exception-item/clearance-customer-exception.module').then(
        (m) => m.ClearanceCustomerExceptionModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.CLEARANCE_PRINT_CUSTOMER_EXCEPTION_ITEM,
      permissions: {
        only: [FusionAppScreens.CLEARANCE_PRINT_CUSTOMER_EXCEPTION_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'clearance-main-branch-printing-item',
    loadChildren: () =>
      import('./clearance-main-branch-printing-item/clearance-main-branch-printing-item.module').then(
        (m) => m.ClearanceMainBranchPrintingModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.CLEARANCE_PRINT_MAIN_BRANCH_ITEM,
      permissions: {
        only: [FusionAppScreens.CLEARANCE_PRINT_MAIN_BRANCH_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingProgramsRoutingModule {}
