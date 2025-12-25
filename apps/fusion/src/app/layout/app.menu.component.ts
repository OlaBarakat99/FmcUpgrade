import { Injector, OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import {
  FusionParentModule,
  FusionSubmodule,
  FusionAppScreens,
} from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { MenuItem } from 'primeng/api';
import { LayoutService } from './service/app.layout.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthService } from '@microSharedLib/services/auth.service';
import { NavigationPaths } from '@fusionCore/routes/NavigationPaths.enum';
import { DialogService } from 'primeng/dynamicdialog';
import { CloseBranchComponent } from '@fusionPages/end-of-day/close-branch/close-branch.component';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html',
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AppMenuComponent extends FusionBase implements OnInit {
  sideMenuModel: MenuItem[] = [];
  currentLanguage: string = '';

  constructor(
    injector: Injector,
    public layoutService: LayoutService,
    private authService: AuthService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'LAYOUT.SIDEMENU.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.sideMenuModel = await this.getSideMenuData();
    this.translateHeaderMenuItems(this.sideMenuModel);
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(this.sideMenuModel);
      });
  }

  async getSideMenuData() {
    return [
      {
        id: 'HOME-PARENT-MENU',
        label: '',
        items: [
          {
            id: 'DASHBOARD-LINK-ITEM',
            label: '',
            icon: 'pi pi-fw pi-th-large mx-1',
            routerLink: ['/dashboard'],
            state: { user: 10, salary: 15000 },
          },
        ],
      },
      {
        id: 'PROGRAM-APP-MENU',
        label: '',
        items: [
          {
            id: 'SETTINGS-SUBMENU',
            label: '',
            class: 'first-level-module',
            visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.SETTING_MODULE
            ),
            items: [
              {
                id: 'ADMIN-SETTINGS-SUBMODULE',
                label: '',
                class: 'second-level-module',
                visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.ADMIN_SETTINGS_SUBMODULE
                ),
                items: [
                  {
                    id: 'ADMIN-SETTING-BRANCHES-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/branches'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.ADMIN_SETTING_BRANCHES_ITEM
                    ),
                  },
                  {
                    id: 'ADMIN-SETTING-USERS-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/users'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.ADMIN_SETTING_USERS_ITEM
                    ),
                  },
                  {
                    id: 'ADMIN-SETTING-UPDATE-USER-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/auth/update-user-data'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.ADMIN_SETTING_UPDATE_USER_ITEM
                    ),
                  },
                  {
                    id: 'ADMIN-SETTING-PASSWORD-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/auth/update-password'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.ADMIN_SETTING_UPDATE_PASSWORD_ITEM
                    ),
                  },
                  {
                    id: 'ADMIN-SETTING-SUBSTITUTE-EMPLOYEE-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/substitute-employee'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.ADMIN_SETTING_SUBSTITUTE_USER_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'SYSTEM-CONFIG-ITEM',
                label: '',
                class: 'second-level-module',
                visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.SYSTEM_CONFIG_SUBMODULE
                ),
                items: [
                  {
                    id: 'SYSTEM-CONFIG-REPORT-PERMISSION-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/roles'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_ROLES_ITEM
                    ),
                  },
                  {
                    id: 'SYSTEM-CONFIG-BASIC-DATA-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/basic-data'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_BASIC_DATA_ITEM
                    ),
                  },
                  {
                    id: 'SYSTEM-SETTINGS-MAIN-PAGE-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/settings'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_SETTING_MAIN_SCREEN_ITEM
                    ),
                  },
                  {
                    id: 'SYSTEM-CONFIG-ECONOMIC-SECTOR-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/economic-sector'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_ECONOMIC_SECTOR_ITEM
                    ),
                  },
                  {
                    id: 'SYSTEM-CONFIG-REGION-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/regions'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_REGION_ITEM
                    ),
                  },
                  {
                    id: 'SYSTEM-CONFIG-COUNTRY-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/country'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_COUNTRY_ITEM
                    ),
                  },
                  {
                    id: 'SYSTEM-CONFIG-STATE-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/state'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_STATE_ITEM
                    ),
                  },
                  {
                    id: 'SYSTEM-CONFIG-CITY-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/city'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_CITY_ITEM
                    ),
                  },
                  {
                    id: 'SYSTEM-CONFIG-VILLAGE-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/lookups/village'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_CONFIG_VILLAGE_ITEM
                    ),
                  },
                ],
              },
            ],
          },
          {
            id: 'FINANCIAL-MANAGE-MODULE',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.FINANCIAL_MANAGE_MODULE
            ),
            items: [
              {
                id: 'SETTING-FINANCIAL-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.SETTING_FINANCIAL_SUBMODULE
                ),
                items: [
                  {
                    id: 'SETTING-FINANCIAL-TREE-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/financial-tree'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_FINANCIAL_TREE_ITEM
                    ),
                  },
                  {
                    id: 'SETTING_GL_ENTRIES_ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/gl-entries'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_GL_ENTRIES_ITEM
                    ),
                  },
                  {
                    id: 'SETTING_DELETE_GL_ENTRIES_ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/gl-delete'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_GL_ENTRIES_ITEM
                    ),
                  },
                  {
                    id: 'SETTING_ALLOCATE_BRANCHES_ENTRIES_ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/allocate-branch-entries'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_ALLOCATE_BRANCHES_ENTRIES_ITEM
                    ),
                  },
                  {
                    id: 'SETTING-BANKS-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/banks'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_BANKS_ITEM
                    ),
                  },
                  {
                    id: 'SETTING-CURRENCY-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/currency'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_CURRENCY_ITEM
                    ),
                  },
                  {
                    id: 'SETTING-GL-CASH-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/gl-cash'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'SETTING-BRANCH-TRANSFEAR-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.SETTING_FINANCIAL_BRANCH_INTRANS_SUBMODULE
                ),
                items: [
                  {
                    id: 'BRANCH-TRANSFEAR-OPEN-SAFE-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/branch-internal-transfear/br-trans-open'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_OPEN_SAFE_ITEM
                    ),
                  },
                  {
                    id: 'BRANCH-TRANSFEAR-CLOSE-SAFE-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/branch-internal-transfear/br-trans-close'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_CLOSE_SAFE_ITEM
                    ),
                  },
                  {
                    id: 'BRANCH-TRANSFEAR-RECIVE-SAFE-ITEM',
                    label: '',
                    class: 'page-level',
                    routerLink: [
                      '/financial/branch-internal-transfear/br-trans-exchange',
                    ],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_FINANCE_BRANCH_INTRANS_RECIVE_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'SETTING-BRANCH-TRANSFEAR-BETWEEM-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.SETTING_FINANCIAL_BRANCH_BETWEEN_TRANS_SUBMODULE
                ),
                items: [
                  {
                    id: 'HQ-TRANS-CREATE-TO-BR',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/branch-between-transfear/hq-trans-to-br'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.HQ_FINANCE_TRANS_TO_BRS_CREATE_ITEM
                    ),
                  },
                  {
                    id: 'BRANCH-BETWEEN-TRANS-CREATE-CASH-RECIVE',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/branch-between-transfear/br-trans-create'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_CREATE_ITEM
                    ),
                  },
                  {
                    id: 'BRANCH-BETWEEN-TRANS-CASH-RECIVE',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/branch-between-transfear/br-trans-cash'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_REVICE_ITEM
                    ),
                  },
                  {
                    id: 'BRANCH-BETWEEN-TRANS-CANCEL-CASH-RECIVE',
                    label: '',
                    class: 'page-level',
                    routerLink: ['/financial/branch-between-transfear/br-trans-cancel'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_FINANCE_TRANS_BETWEEN_CURR_CANCEL_ITEM
                    ),
                  },
                ],
              },
            ],
          },
          {
            id: 'FUNDING-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.FUNDING_MODULE
            ),
            items: [
              {
                id: 'FUNDING-PRODUCT-SETTING-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_PRODUCT_SETTING_SUBMODULE
                ),
                items: [
                  {
                    id: 'PRODUCT-SETTING-RETURN-PRICING-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/interests-pricing'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_INTERESTS_ITEM
                    ),
                  },
                  {
                    id: 'PRODUCT-SETTING-SERVICE-EXPENSES-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/expenses'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_EXPENSES_ITEM
                    ),
                  },
                  {
                    id: 'PRODUCT-SETTING-SERVICE-DOCUMENTS-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/documents'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_DOCUMENTS_ITEM
                    ),
                  },
                  {
                    id: 'PRODUCT-SETTING-PORTFOLIO-FUNDING-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/funding-sources'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_FUNDING_SOURCES_ITEM
                    ),
                  },
                  {
                    id: 'PRODUCT-SETTING-WORK-PROCEDURE-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/workflow-setup'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.WORKFLOW_SETUP_ITEM
                    ),
                  },
                  {
                    id: 'PRODUCT-SETTING-ISSSUE-SOURCE-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/issue-soruce'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_ISSUE_SOURCES_ITEM
                    ),
                  },
                  {
                    id: 'PRODUCT-SETTING-SERVICE-INSURANCE-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/insurance-companies'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_INSURANCE_COMPANIES_ITEM
                    ),
                  },
                  {
                    id: 'PRODUCT-SETTING-FINANCING-PRODUCT-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/products'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PRODUCT_PRODUCTS_ITEM
                    ),
                  },
                  {
                    id: 'PRODUCT-SETTING-CREDIT-SCORES-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/credit-scoring'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_SETTING_REQUEST_SCORES_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING_PRODUCT_AUDITORS_ITEM',
                    label: '',
                    routerLink: ['/financial-policies/product-auditor'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PRODUCT_AUDITORS_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'FUNDING-ALLOTMENTS-SUBMENU',
                label: '',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_ALLOCATIONS_SUBMODULE
                ),
                class: 'second-level-module',
                items: [
                  {
                    id: 'ALLOTMENTS-PROVISION-ITEM',
                    label: '',
                  },
                ],
              },
              {
                id: 'FUNDING-OFFERS-SUBMENU',
                label: '',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_PROMOTION_SUBMODULE
                ),
                class: 'second-level-module',
                items: [
                  {
                    id: 'OFFERS-CONNECT-TO-CUSTOMER-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/promotion-customers'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PROMOTION_CUST_ITEM
                    ),
                  },
                  {
                    id: 'OFFERS-CONNECT-TO-MERCHANTS-ITEM',
                    label: '',
                    visible: false,
                  },
                  {
                    id: 'OFFERS-CONNECT-TO-MERCHANDISE-ITEM',
                    label: '',
                    visible: false,
                  },
                  {
                    id: 'OFFERS-OFFERS-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/promotions'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PROMOTION_ITEM
                    ),
                  },
                  {
                    id: 'OFFERS-CONNECT-TO-COMPANY-ITEM',
                    label: '',
                    visible: false,
                  },
                ],
              },
              {
                id: 'FUNDING-INSURANCE-SUBMENU',
                label: '',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.PRODUCTS_FUNDING_INSURANCE_SUBMODULE
                ),
                class: 'second-level-module',
                items: [
                  {
                    id: 'FUNDING-INSURANCE-ITEM',
                    label: '',
                    routerLink: ['/financial-policies/funding-insurance-item'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.PRODUCTS_FUNDING_INSURANCE_ITEM
                    ),
                  },
                ],
              },
            ],
          },
          {
            id: 'SUBMITING-ORDERS-MENU',
            label: '',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.SUBMITTING_ORDER_MODULE
            ),
            class: 'first-level-module',
            items: [
              {
                id: 'SUBMITING-ORDERS-ENQUIRY-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.SUBMITING_ORDERS_ENQUIRY_SUBMODULE
                ),
                items: [
                  {
                    id: 'SUBMIT-ORDER-CUSTOMER-ENQUIRY-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/client-inquiry'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_CLIENTINQUIRY_ITEM
                    ),
                  },
                  {
                    id: 'SUBMIT-ORDER-CUSTOMER-ACCEPTANCE-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/client-accept-mesurments'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_CLIENTACCEPTMESURMENT_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'CUSTOMERS_DATA_SUBMODULE',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.CUSTOMERS_DATA_SUBMODULE
                ),
                items: [
                  {
                    id: 'FUNDING-REQUESTS-CLIENTS-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/customer'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING-REQUESTS-CLIENTS-BASIC-DATA-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/customer-basic-data'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_CUSTOMER_BASIC_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING-REQUESTS-COMPANY-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/company'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_COMPANY_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING-REQUESTS-ENTERPRISE-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/organization'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_ORGANIZATION_ITEM
                    ),
                  },
                  {
                    id: 'MERCHANTS-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/merchants'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_MERCHANTS_ITEM
                    ),
                  },
                  {
                    id: 'MERCHANT-PRODUCT-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/merchant-products'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SETTING_MERCHANTS_PRODUCTS_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'SUBMITING-ORDERS-FUNDING-REQUESTS-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.SUBMITING_ORDERS_FUNDING_REQUESTS_SUBMODULE
                ),
                items: [
                  {
                    id: 'FUNDING-REQUESTS-ORDERS-FOLLOW-ITEM',
                    label: '',
                    routerLink: ['/funding-requests'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PRODUCT_FUNDING_REQUEST_ITEM
                    ),
                  },
                  // {
                  //   id: 'TANM-FUNDING-REQUESTS-ITEM',
                  //   label: '',
                  //   routerLink: ['/funding-requests/tanm-funding-request'],
                  //   visible: await this.menuService.checkIfScreenExistsAsync(
                  //     FusionAppScreens.TANM_FUNDING_REQUESTS_ITEM
                  //   ),
                  // },
                  {
                    id: 'FUNDING-REQUESTS-COMPANY-REQUEST-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/sme'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_COMPANY_REQUEST_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING-REQUESTS-INDIVIDUAL-REQUEST-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/create-personal-fund'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_INDIVIDUAL_REQUEST_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING-REQUESTS-GROUP-REQUEST-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/group'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_GROUPS_REQUEST_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING-REQUESTS-POWER-REQUEST-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/power'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_POWER_REQUEST_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING-REQUESTS-CALC-INSTLLMENT-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/premium-calculation'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PREMIUM_CALCULATION_ITEM
                    ),
                  },
                  {
                    id: 'SUBMIT-ORDER-FUND-TRACK-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/fund-track'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_TRACKING_ITEM
                    ),
                  },
                  {
                    id: 'FUND-FREEZED-TRACK-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/fund-freezed-tracking'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_FREEZED_REQUESTS_TRACKING_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING-REQUEST-FROM-FILE-ITEM',
                    label: '',
                    routerLink: ['/funding-requests/create-fund-from-file'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_FROM_FILE_ITEM
                    ),
                  },
                ],
              },
            ],
          },
          {
            id: 'FUNDING-PROG-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.FINANCIN_PROGRAMS_MODULE
            ),
            items: [
              {
                id: 'FUNDING-PROG-DAILY-TRANSACTIONS-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_PROG_DAILY_TRANSACTIONS_SUBMODULE
                ),
                items: [
                  {
                    id: 'SERVICE-TRANS-PAY-ORDER-COMM-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/pay-order-commissions`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PAY_ORDER_COMMISSIONS_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-FUNFING-DISBURSMENT-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/funding-disbursement`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_REQUESTS_FUNDING_DISBURSEMENT_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-BRANCH-FUNFING-DISBURSMENT-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/funding-branch-disbursement`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_DISBURSEMENT_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-GROUP-DISBURSMENT-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/group-disbursement`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.GROUP_FUND_CREATE_DEBT_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-SERVICE-PREMIUM-COLLECTION-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/premium-collection`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PREMIUM_COLLECTION_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-SERVICE-FUNDING-CLOSEON-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/funding-close`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_CLOSE_FUND_FULLPAYMENT_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-EARLY-PAYMENT-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/early-payment`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_EARLY_PAYMENT_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-QUERY-FUND-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/funding-personal-service-query`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_QUERY_SERVICE_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-DISBURSMENT-PAYMENTS-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/disbursement-payments`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_DISBURSEMENT_SEGMENTATION_ITEM
                    ),
                  },
                  {
                    id: 'CANCEL-CLOSE-FUND-ITEM',
                    label: '',
                    routerLink: ['/funding-prog-service/cancel-close-fund'],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CANCEL_CLOSE_FUND_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-CANCEL-FUNFING-DISBURSMENT-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/cancel-funding-disbursement`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_CANCEL_FUNDING_DISBURSEMENT_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-CANCEL-OF-SERVICE-ITEM',
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNCING_CANCEL_REQUEST_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-CANCEL-PAYMENT-ITEM',
                    routerLink: ['/funding-requests/cancel-payment'],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_CANCEL_PAYMENT_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-INTEGRATION-OF-SERVICE-ITEM',
                    label: '',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/merge-services`,
                    ],
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_MERGE_SERVICE_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING_POSTPONE_PREMIUMS_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/postpone-premiums`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_POSTPONE_PREMIUMS_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-RESCHDULE-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/reschedule`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_RESCHEDULE_ITEM
                    ),
                  },
                  {
                    id: 'FUNDING_DOWNLOAD_DOCS_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/funding-download-docs`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_DOWNLOAD_DOCS_ITEM
                    ),
                  },
                  {
                    id: 'GROUP_FUND_UPDATE_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/updateGroupLending`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.GROUP_FUND_UPDATE_ITEM
                    ),
                  },
                  {
                    id: 'SERVICE-TRANS-SERVICE-PREMIUM-COLLECTION-FROM-FILE-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/premium-collection-from-file`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.FUNDING_PREMIUM_COLLECTION_FILE_ITEM
                    ),
                  },
                  {
                    id: 'UPDATE-FUNDING-SEGMENTATION-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/update-funding-segmentation`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.UPDATE_FUND_SEGMENTATION_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'FUNDING-SME-DAILY-TRANSACTIONS-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_SME_DAILY_TRANSACTIONS_SUBMODULE
                ),
                items: [
                  {
                    id: 'SME_FUND_QUERY_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/sme-fund-query`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SME_FUND_QUERY_ITEM
                    ),
                  },
                  {
                    id: 'SME_DISBURSEMENT_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/sme-disbursement`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SME_DISBURSEMENT_ITEM
                    ),
                  },
                  {
                    id: 'SME_DISBURSEMENT_SEGMENTS_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/sme-disbursement-segments`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SME_DISBURSEMENT_SEGMENTS_ITEM
                    ),
                  },
                  {
                    id: 'SME_PREMIUM_COLLECTION_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/sme-premium-collection`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SME_PREMIUM_COLLECTION_ITEM
                    ),
                  },
                  {
                    id: 'SME_EARLY_PAYMENT_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/sme-early-payment`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SME_EARLY_PAYMENT_ITEM
                    ),
                  },
                  {
                    id: 'SME_RESCHEDULE_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/sme-reschedule`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SME_RESCHEDULE_ITEM
                    ),
                  },
                  {
                    id: 'SME_POSTPONE_PREMIUMS_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/sme-postpone-premiums`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SME_POSTPONE_PREMIUMS_ITEM
                    ),
                  },
                  {
                    id: 'SME_MERGE_FUNDS_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/sme-merge-funds`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.SME_MERGE_FUNDS_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'FUNDING-CONSUMER-DAILY-TRANSACTIONS-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_CONSUMER_DAILY_TRANSACTIONS_SUBMODULE
                ),
                items: [
                  {
                    id: 'CONSUMER_FUND_QUERY_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/consumer-fund-query`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CONSUMER_FUND_QUERY_ITEM
                    ),
                  },
                  {
                    id: 'CONSUMER_DISBURSEMENT_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/consumer-disbursement`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CONSUMER_DISBURSEMENT_ITEM
                    ),
                  },
                  {
                    id: 'CONSUMER_DISBURSEMENT_SEGMENTS_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/consumer-disbursement-segments`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CONSUMER_DISBURSEMENT_SEGMENTS_ITEM
                    ),
                  },
                  {
                    id: 'CONSUMER_PREMIUM_COLLECTION_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/consumer-premium-collection`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CONSUMER_PREMIUM_COLLECTION_ITEM
                    ),
                  },
                  {
                    id: 'CONSUMER_EARLY_PAYMENT_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/consumer-early-payment`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CONSUMER_EARLY_PAYMENT_ITEM
                    ),
                  },
                  {
                    id: 'CONSUMER_RESCHEDULE_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/consumer-reschedule`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CONSUMER_RESCHEDULE_ITEM
                    ),
                  },
                  {
                    id: 'CONSUMER_POSTPONE_PREMIUMS_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/consumer-postpone-premiums`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CONSUMER_POSTPONE_PREMIUMS_ITEM
                    ),
                  },
                  {
                    id: 'CONSUMER_MERGE_FUNDS_ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/consumer-merge-funds`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CONSUMER_MERGE_FUNDS_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'FUNDING-INSURANCE-TRANSACTIONS-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_INSURANCE_TRANSACTIONS_SUBMODULE
                ),
                items: [
                  {
                    id: 'INSURANCE-BOOKING-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/insurance-booking-item`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.INSURANCE_BOOKING_ITEM
                    ),
                  },
                  {
                    id: 'INSURANCE-CANCEL-BOOKING-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/cancel-insurance-booking-item`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.INSURANCE_CANCEL_BOOKING_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'CLEARANCE-CLOSED-FUNDS-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.CLEARANCE_CLOSED_FUNDS_SUBMODULE
                ),
                items: [
                  {
                    id: 'CLEARANCE-PRINT-BRANCH-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/clearance-branch-printing-item`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CLEARANCE_PRINT_BRANCH_ITEM
                    ),
                  },
                  {
                    id: 'CLEARANCE-PRINT-CUSTOMER-EXCEPTION-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/clearance-customer-exception-item`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CLEARANCE_PRINT_CUSTOMER_EXCEPTION_ITEM
                    ),
                  },
                  {
                    id: 'CLEARANCE-PRINT-MAIN-BRANCH-ITEM',
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_FUNDING_PROGRAMS}/clearance-main-branch-printing-item`,
                    ],
                    label: '',
                    visible: await this.menuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CLEARANCE_PRINT_MAIN_BRANCH_ITEM
                    ),
                  },
                ],
              },
              {
                id: 'FUNDING-OVERDRAFT-DAILY-TRANSACTIONS-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_OVERDRAFT_DAILY_TRANSACTIONS_SUBMODULE
                ),
                items: [],
              },
            ],
          },
          {
            id: 'COLLECTION-FOLLOW-SUBMENU',
            label: '',
            class: 'first-level-module',
            visible: await this.getMenuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.COLLECTION_MODULE
            ),
            items: [
              {
                id: 'COLLECTION-USER-STATE-ITEM',
                label: '',
                class: 'second-level',
                routerLink: ['/collection/collection-user-state'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.COLLECTION_USER_STATE_ITEM
                ),
              },
              {
                id: 'COLLECTION-COMPANY-ITEM',
                label: '',
                class: 'second-level',
                routerLink: ['/collection/collection-company'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.COLLECTION_COMPANY_ITEM
                ),
              },
              {
                id: 'COLLECTION-UPLOAD-FUNDING-ITEM',
                label: '',
                class: 'second-level',
                routerLink: ['/collection/collection-funding-upload'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.COLLECTION_FUND_UPLOAD_ITEM
                ),
              },
              {
                id: 'COLLECTION-ASSIGN-FUNDING-ITEM',
                label: '',
                class: 'second-level',
                routerLink: ['/collection/collection-assign-funding'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.COLLECTION_ASSIGN_FUND_ITEM
                ),
              },
              {
                id: 'COLLECTION-FOLLOW-FUNDING-ITEM',
                label: '',
                class: 'second-level',
                routerLink: ['/collection/collection-follow-funding'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.COLLECTION_USER_WORKING_ITEM
                ),
              },
            ],
          },
          {
            id: 'FUNDING_WRITEOFF_SETTING_MODULE',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.FUNDING_WRITEOFF_SETTING_MODULE
            ),
            items: [
              {
                id: 'SERVICE-EXECUTION-DATA-PROCESS-TEIM',
                label: '',
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.FUNDING_WRITEOFF_DATA_ITEM
                ),
                routerLink: ['/write-off/prepare-write-off'],
              },
              {
                id: 'SERVICE-EXECUTION-APPROVAL-DATA-TEIM',
                label: '',
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.FUNDING_WRITEOFF_REVIEW_ITEM
                ),
                routerLink: ['/write-off/review-write-off'],
              },
              {
                id: 'SERVICE-EXECUTION-EXECUTION-DATA-TEIM',
                label: '',
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.FUNDING_WRITEOFF_EXECUTE_ITEM
                ),
                routerLink: ['/write-off/excute-write-off'],
              },
            ],
          },
          {
            id: 'BLACK-LIST-PARENT-ITEM',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.BLACK_LIST_MODULE
            ),
            items: [
              {
                id: 'BLACK-LIST-AUTOMATED-BLOCK-LIST-ITEM',
                label: '',
                routerLink: ['/black-list/black-list-setup'],
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.BLACK_LIST_SETUP_ITEM
                ),
              },
              {
                id: 'BLACK-LIST-FREEZ-CLIENT-ITEM',
                label: '',
                routerLink: ['/black-list/black-list-add-customer'],
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.BLACK_LIST_ADD_CUSTOMER_ITEM
                ),
              },
              {
                id: 'BLACK-LIST-UNFREEZ-ITEM',
                label: '',
                routerLink: ['/black-list/black-list-cancel-customer'],
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.BLACK_LIST_REMOVE_CUSTOMER_ITEM
                ),
              },
              {
                id: 'BLACK-LIST-BLACKLIST-QUERY-ITEM',
                label: '',
                routerLink: ['/black-list/black-list-query'],
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.BLACK_LIST_QUERY_CUTOMERS_ITEM
                ),
              },
            ],
          },
          {
            id: 'OFFLOADING_MODULE',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.OFFLOADING_MODULE
            ),
            items: [
              {
                id: 'RIGHT-REFFERAL-CONCENT-ITEM',
                label: '',
                routerLink: [`/right-assignment/approve-process`],
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.OFFLOADING_SETUP_ITEM
                ),
              },
              {
                id: 'RIGHT-REFFERAL-PROCESSING-ITEM',
                label: '',
                routerLink: [`/right-assignment/prepare-data`],
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.OFFLOADING_DATA_ITEM
                ),
              },
              {
                id: 'RIGHT-REFFERAL-REVIEW-ITEM',
                label: '',
                routerLink: [`/right-assignment/review-data`],
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.OFFLOADING_REVIEW_ITEM
                ),
              },
              {
                id: 'RIGHT-REFFERAL-EXECUTION-ITEM',
                label: '',
                routerLink: [`/right-assignment/execute`],
                visible: await this.menuService.checkIfScreenExistsAsync(
                  FusionAppScreens.OFFLOADING_EXECUTE_ITEM
                ),
              },
            ],
          },
          {
            id: 'OVERSIGHT-REVIEW-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.OVERSIGHT_PORTIFOLIO_MODULE
            ),
            items: [
              {
                id: 'SERVICE-TRANSFER-ITEM',
                label: '',
                class: 'second-level-module',
                visible: true,
                items: [
                  {
                    id: 'LO-SERVICE-TRANSFER-ITEM',
                    label: '',
                    //  visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                    //   FusionSubmodule.LOAN_OFFICER_PORTIFOLIO_SUBMODULE
                    // ),
                    routerLink: ['/oversight-review/loan-officer-service-transfer'],
                  },
                  {
                    id: 'BR-SERVICE-TRANSFER-ITEM',
                    label: '',
                    //  visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                    //   FusionSubmodule.LOAN_OFFICER_PORTIFOLIO_SUBMODULE
                    // ),
                    routerLink: ['/oversight-review/branch-service-transfer'],
                  },
                ],
              },
              {
                id: 'PROVISION-LAYERS-ITEM',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.LOAN_OFFICER_PORTIFOLIO_SUBMODULE
                ),
                routerLink: ['/oversight-review/provision-layers'],
              },
              {
                id: 'FUNDING-RISKS-SUBMENU',
                label: '',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionSubmodule.FUNDING_RISK_SETTING_SUBMODULE
                ),
                class: 'second-level-module',
                items: [
                  {
                    id: 'RISK-SETTING-ITEM',
                    label: '',
                    routerLink: ['/oversight-review/risks-setting'],
                  },
                  {
                    id: 'RISK-BRANCH-ITEM',
                    label: '',
                    routerLink: ['/oversight-review/risk-branch'],
                  },
                  {
                    id: 'RISK-USERS-ITEM',
                    label: '',
                    routerLink: ['/oversight-review/risk-users'],
                  },
                ],
              },
            ],
          },
          {
            id: 'END-OF-DAY-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.EOD_MODULE
            ),
            items: [
              {
                id: 'END-OFDAY-ALL-SUBMENU',
                label: '',
                icon: 'pi pi-fw pi-print',
                class: 'second-level-module',
                visible: true,
                items: [
                  {
                    id: 'END-OFDAY-FINAL-RESULT-ITEM',
                    label: '',

                    routerLink: [`/${NavigationPaths.NAVIGATE_TO_END_OF_DAY}/calendar`],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.CALENDAR_UPDATE_ITEM
                    ),
                  },
                  {
                    id: 'END-OFDAY-CLOSE-BRANCH-ITEM',
                    label: '',
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.BRANCH_EOD_CLOSE_ITEM
                    ),
                    command: () => {
                      this.openCloseBranch();
                    },
                  },
                  {
                    id: 'ALL-BRANCH-EOD-CLOSE-ITEM',
                    label: '',
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.EOD_PROCESS_ITEM
                    ),
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_END_OF_DAY}/all-branch-close`,
                    ],
                  },
                  {
                    id: 'END-OFDAY-RUN-PROCEDURE-ITEM',
                    label: '',
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.EOD_PROCESS_ITEM
                    ),
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_END_OF_DAY}/run-procedure`,
                    ],
                  },
                  {
                    id: 'END-OFDAY-TELLERS-CASH-COUNT-ITEM',
                    label: '',
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.TELLERS_CASH_COUNT_ITEM
                    ),
                    routerLink: [
                      `/${NavigationPaths.NAVIGATE_TO_END_OF_DAY}/tellers-cash-count`,
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: 'BRANCH-RM-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.BRANCH_REQUEST_MANGEMENT_MODULE
            ),
            items: [
              {
                id: 'RM-MAKER-ITEM',
                label: '',
                routerLink: [`/${NavigationPaths.NAVIGATE_TO_BRANCH_RM}/Rm-Makers`],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.MAKE_BRANCH_RM_ITEM
                ),
              },
              {
                id: 'RM-CHECKER-ITEM',
                label: '',
                routerLink: [`/${NavigationPaths.NAVIGATE_TO_BRANCH_RM}/Rm-Checkers`],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.CHECK_BRANCH_RM_ITEM
                ),
              },
              {
                id: 'RM-CREATE-REV-ITEM',
                label: '',
                routerLink: [`/${NavigationPaths.NAVIGATE_TO_BRANCH_RM}/rm-rev-create`],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.RM_CREATE_CANCEL_REV_EXP_ITEM
                ),
              },
              {
                id: 'RM-REVIEW-REV-ITEM',
                label: '',
                routerLink: [`/${NavigationPaths.NAVIGATE_TO_BRANCH_RM}/rm-rev-review`],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.RM_REVIEW_CANCEL_REV_EXP_ITEM
                ),
              },
            ],
          },
          {
            id: 'INCENTIVES-MICRO-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.INCENTIVES_MICRO_MODULE
            ),
            items: [
              {
                id: 'INCENTIVES-NEW-REQUEST-ITEM',
                label: '',
                routerLink: [
                  `/${NavigationPaths.NAVIGATE_TO_INCENTIVES}/incentive-new-request`,
                ],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.INCENTIVES_NEW_REQUEST_ITEM
                ),
              },
              {
                id: 'INCENTIVES-NEW-ISSUE-ITEM',
                label: '',
                routerLink: [
                  `/${NavigationPaths.NAVIGATE_TO_INCENTIVES}/incentive-issue-request`,
                ],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.INCENTIVES_NEW_ISSUE_ITEM
                ),
              },
              {
                id: 'INCENTIVE-EXTRA-ITEM',
                label: '',
                routerLink: [
                  `/${NavigationPaths.NAVIGATE_TO_INCENTIVES}/incentive-extra`,
                ],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.INCENTIVES_OTHERS_ITEM
                ),
              },
            ],
          },
          {
            id: 'RECONCILE-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.RECONCILE_MODULE
            ),
            items: [
              {
                id: 'RECONCILE-UPLOAD-ITEM',
                label: '',
                routerLink: ['/reconcile/reconcile-upload'],
              },
              {
                id: 'RECONCILE-SETTLEMENT-ITEM',
                label: '',
                routerLink: ['/reconcile/reconcile-settlement'],
              },
            ],
          },
          {
            id: 'BOOKS-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.BOOKS_MODULE
            ),
            items: [
              {
                id: 'RECIEVE-BOOK-ITEM',
                label: '',
                routerLink: ['/books/recieve-books-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.RECEIVE_BOOKS_ITEM
                ),
              },
            ],
          },
          {
            id: 'EXPENSES-REVENUE-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.EXPENSES_REVENUE_MODULE
            ),
            items: [
              {
                id: 'SETUP-EXPENSES-ITEM',
                label: '',
                routerLink: ['/expenses-revenue/setup-expenses-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.SETUP_EXPENSES_ITEM
                ),
              },
              {
                id: 'SETUP-REVENUE-ITEM',
                label: '',
                routerLink: ['/expenses-revenue/setup-revenue-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.SETUP_REVENUE_ITEM
                ),
              },
              {
                id: 'ADD-EXPENSES-ITEM',
                label: '',
                routerLink: ['/expenses-revenue/add-expenses-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.EXPENSES_ADD_ITEM
                ),
              },
              {
                id: 'CANCEL-EXPENSES-ITEM',
                label: '',
                routerLink: ['/expenses-revenue/cancel-expenses-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.EXPENSES_CANCEL_ITEM
                ),
              },
              {
                id: 'APPROVE-EXPENSES-ITEM',
                label: '',
                routerLink: ['/expenses-revenue/expenses-approve-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.EXPENSES_APPROVE_ITEM
                ),
              },
              {
                id: 'APPROVE-EXECUTE-ITEM',
                label: '',
                routerLink: ['/expenses-revenue/expenses-execute-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.EXPENSES_EXECUTE_ITEM
                ),
              },
              {
                id: 'ADD-REVENUE-ITEM',
                label: '',
                routerLink: ['/expenses-revenue/add-revenue-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.REVENUE_ADD_ITEM
                ),
              },
              {
                id: 'CANCEL-REVENUE-ITEM',
                label: '',
                routerLink: ['/expenses-revenue/cancel-revenue-item'],
                visible: await this.getMenuService.checkIfScreenExistsAsync(
                  FusionAppScreens.REVENUE_CANCEL_ITEM
                ),
              },
            ],
          },
          {
            id: 'REPORTS-MENU',
            label: '',
            class: 'first-level-module',
            visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
              FusionParentModule.REPORTING_MODULE
            ),
            items: [
              {
                id: 'REPORTS-REPORTS-SUBMENU',
                label: '',
                class: 'second-level-module',
                visible: await this.menuService.checkIfModuleSubmoduleExistsAsync(
                  FusionParentModule.REPORTING_MODULE
                ),
                items: [
                  {
                    id: 'REPORTS-REPORTS-PRINT-ITEM',
                    label: '',
                    routerLink: ['/reports'],
                    visible: await this.getMenuService.checkIfScreenExistsAsync(
                      FusionAppScreens.REPORTING_REPORTS_ITEM
                    ),
                  },
                ],
              },
            ],
          },
        ],
      },
    ];
  }
  openCloseBranch() {
    this.dialogService.open(CloseBranchComponent, {
      rtl: true,
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      width: '45vw',
      data: {},
    });
  }
  doSignout() {
    this.authService
      .signout()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.authService.setUserLoggedIn(false);
        this.getLocalStorage().removeLocal(LocalStorageKeys.APP_TOKEN_SESSION);
        this.getLocalStorage().removeSession(LocalStorageKeys.APP_TOKEN_SESSION);
        this.getLocalStorage().removeSession(LocalStorageKeys.APP_IS_LOGGED);
        this.getRouter().navigate(['/auth/login']);
      });
  }

  /** translate any menu list by using its id as a key to put it in translation file */
  translateHeaderMenuItems(childeren: any[]) {
    for (let item of childeren) {
      if (item.separator) continue;
      item.label = this.getTranslation().instant(
        `${this.messageTranslationPrefix}${item.id}`
      );
      item.subtitleText = item.subtitle
        ? this.getTranslation().instant(
            `${this.messageTranslationPrefix}${item.subtitle}`
          )
        : '';
      if (item.items) {
        this.translateHeaderMenuItems(item.items);
      }
    }
    this.sideMenuModel = [...childeren];
  }
}
