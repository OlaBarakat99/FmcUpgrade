import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FusionAppScreens } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { NgxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
  {
    path: 'interests-pricing',
    loadChildren: () =>
      import('./interests-pricing/interests-pricing.module').then(
        (m) => m.InterestsPricingModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_INTERESTS_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_INTERESTS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'expenses',
    loadChildren: () =>
      import('./expenses/expenses.module').then((m) => m.ExpensesModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_EXPENSES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_EXPENSES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'documents',
    loadChildren: () =>
      import('./documents/documents.module').then((m) => m.DocumentsModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_DOCUMENTS_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_DOCUMENTS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'funding-sources',
    loadChildren: () =>
      import('./funding-sources/funding-sources.module').then(
        (m) => m.FundingSourcesModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_FUNDING_SOURCES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_FUNDING_SOURCES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'workflow-setup',
    loadChildren: () =>
      import('./workflow-setup/workflow-setup.module').then((m) => m.WorkflowSetupModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.WORKFLOW_SETUP_ITEM,
      permissions: {
        only: [FusionAppScreens.WORKFLOW_SETUP_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'insurance-companies',
    loadChildren: () =>
      import('./insurance-companies/insurance-companies.module').then(
        (m) => m.InsuranceCompaniesModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_INSURANCE_COMPANIES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_INSURANCE_COMPANIES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'product-auditor',
    loadChildren: () =>
      import('./product-auditor/product-auditor.module').then(
        (m) => m.ProductAuditorModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PRODUCT_AUDITORS_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PRODUCT_AUDITORS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'credit-scoring',
    loadChildren: () =>
      import('./credit-scoring/credit-scoring.module').then((m) => m.CreditScoringModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_SETTING_REQUEST_SCORES_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_SETTING_REQUEST_SCORES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'products',
    loadChildren: () =>
      import('./products/products.module').then((m) => m.ProductsModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PRODUCT_PRODUCTS_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PRODUCT_PRODUCTS_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'issue-soruce',
    loadChildren: () =>
      import('./issue-source/issue-soruce.module').then((m) => m.IssueSoruceModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.SETTING_ISSUE_SOURCES_ITEM,
      permissions: {
        only: [FusionAppScreens.SETTING_ISSUE_SOURCES_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'promotions',
    loadChildren: () =>
      import('./promotions/promotions.module').then((m) => m.PromotionsModule),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PROMOTION_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PROMOTION_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'promotion-customers',
    loadChildren: () =>
      import('./promotion-customers/promotion-customers.module').then(
        (m) => m.PromotionCustomersModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.FUNDING_PROMOTION_CUST_ITEM,
      permissions: {
        only: [FusionAppScreens.FUNDING_PROMOTION_CUST_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
  {
    path: 'funding-insurance-item',
    loadChildren: () =>
      import('./funding-insurance-item/funding-insurance-item.module').then(
        (m) => m.FundingInsuranceItemModule
      ),
    canLoad: [NgxPermissionsGuard],
    data: {
      screenName: FusionAppScreens.PRODUCTS_FUNDING_INSURANCE_ITEM,
      permissions: {
        only: [FusionAppScreens.PRODUCTS_FUNDING_INSURANCE_ITEM],
        redirectTo: '/dashboard',
      },
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FinancialPoliciesRoutingModule {}
