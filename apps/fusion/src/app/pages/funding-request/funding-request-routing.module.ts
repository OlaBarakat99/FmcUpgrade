import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundingRequestComponent } from './funding-request.component';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';
import { FundPersonalResolver } from './fund-personal/fund-personal.resolver';

const routes: Routes = [
  { path: '', component: FundingRequestComponent },
  {
    path: 'personal',
    loadChildren: () =>
      import('./fund-personal/fund-personal.module').then((m) => m.FundPersonalModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      permissions: {
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'create-personal-fund',
    loadChildren: () =>
      import('./create-fund-personal/create-fund-personal.module').then(
        (m) => m.CreateFundPersonalModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_INDIVIDUAL_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_INDIVIDUAL_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  // {
  //   path: 'tanm-funding-request',
  //   loadChildren: () =>
  //     import('./tanm-funding-request/tanm-funding-request.module').then(
  //       (m) => m.TanmFundingRequestModule
  //     ),
  //   canLoad: [NgxPermissionsGuard],
  //   data: {
  //     screenName: FusionAppScreens.TANM_FUNDING_REQUESTS_ITEM,
  //     permissions: {
  //       only: [FusionAppScreens.TANM_FUNDING_REQUESTS_ITEM],
  //       redirectTo: '/dashboard',
  //     },
  //   },
  // },
  {
    path: 'personal/:serviceId/:stepId/:stageId/:ticketId',
    loadChildren: () =>
      import('./fund-personal/fund-personal.module').then((m) => m.FundPersonalModule),
    canLoad: [NgxPermissionsGuard],
    resolve: {
      fundData: FundPersonalResolver,
    },
    data: {
      screenName: FusionAppScreens.FUNDING_PRODUCT_FUNDING_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PRODUCT_FUNDING_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'sme',
    loadChildren: () => import('./fund-sme/fund-sme.module').then((m) => m.FundSmeModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_COMPANY_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_COMPANY_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'sme/:serviceId/:stepId/:stageId/:ticketId',
    loadChildren: () => import('./fund-sme/fund-sme.module').then((m) => m.FundSmeModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_COMPANY_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_COMPANY_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'group',
    loadChildren: () =>
      import('./fund-group/fund-group.module').then((m) => m.FundGroupModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_GROUPS_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_GROUPS_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'group/:groupId/:stepId/:stageId/:wfCode/:ticketId',
    loadChildren: () =>
      import('./fund-group/fund-group.module').then((m) => m.FundGroupModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_INDIVIDUAL_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_INDIVIDUAL_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'power',
    loadChildren: () =>
      import('./fund-power/fund-power.module').then((m) => m.FundPowerModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_POWER_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_POWER_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'power/:serviceId/:stepId/:stageId/:ticketId',
    loadChildren: () =>
      import('./fund-power/fund-power.module').then((m) => m.FundPowerModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_POWER_REQUEST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_POWER_REQUEST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'client-inquiry',
    loadChildren: () =>
      import('./client-inquiry/client-inquiry.module').then((m) => m.ClientInquiryModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_CLIENTINQUIRY_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_CLIENTINQUIRY_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'client-accept-mesurments',
    loadChildren: () =>
      import('./client-accept-mesurments/client-accept-mesurments.module').then(
        (m) => m.ClientAcceptMesurmentsModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_CLIENTACCEPTMESURMENT_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_CLIENTACCEPTMESURMENT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'organization',
    loadChildren: () =>
      import('./organization/organization.module').then((m) => m.OrganizationModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_ORGANIZATION_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_ORGANIZATION_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },

  {
    path: 'company',
    loadChildren: () => import('./company/company.module').then((m) => m.CompanyModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_COMPANY_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_COMPANY_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },

  {
    path: 'premium-calculation',
    loadChildren: () =>
      import('./premium-calc/premium-calc.module').then((m) => m.PremiumCalcModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PREMIUM_CALCULATION_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PREMIUM_CALCULATION_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'customer',
    loadChildren: () =>
      import('./customer/customer.module').then((m) => m.CustomerModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'customer-basic-data',
    loadChildren: () =>
      import('./customer-basic-data/customer-basic-data.module').then(
        (m) => m.CustomerBasicDataModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_BASIC_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_BASIC_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'cancel-payment',
    loadChildren: () =>
      import('./cancel-payments/cancel-payments.module').then(
        (m) => m.CancelPaymentsModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_CANCEL_PAYMENT_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_CANCEL_PAYMENT_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'fund-track',
    loadChildren: () =>
      import('./fund-track/fund-track.module').then((m) => m.FundTrackModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_REQUESTS_TRACKING_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_REQUESTS_TRACKING_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'fund-freezed-tracking',
    loadChildren: () =>
      import('./fund-freezed-tracking/fund-freezed-tracking.module').then(
        (m) => m.FundFreezedTrackModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_FREEZED_REQUESTS_TRACKING_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_FREEZED_REQUESTS_TRACKING_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'merchants',
    loadChildren: () =>
      import('./merchants/merchants.module').then((m) => m.MerchantsModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_MERCHANTS_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_MERCHANTS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'merchant-products',
    loadChildren: () =>
      import('./merchant-products/merchant-products.module').then(
        (m) => m.MerchantProductsModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_MERCHANTS_PRODUCTS_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_MERCHANTS_PRODUCTS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'create-fund-from-file',
    loadChildren: () =>
      import('./funding-request-from-file/funding-request-from-file.module').then(
        (m) => m.FundingRequestFromFileModule
      ),
    canLoad: [NgxPermissionsGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingRequestRoutingModule {}
