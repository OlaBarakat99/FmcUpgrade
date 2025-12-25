import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FundingRequestEntity } from '@microSharedLib/core/models/interfaace/Entity/FundingRequestModel.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FundTrackMoveStepComponent } from './components/fund-track-move-step/fund-track-move-step.component';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { UpdateReviewerComponent } from './components/update-reviewer/update-reviewer.component';

@Component({
    selector: 'micro-finance-fund-track',
    templateUrl: './fund-track.component.html',
    styleUrls: ['./fund-track.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundTrackComponent extends FusionBase implements OnInit {
  currentLanguage: string;
  tableData: any[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedRow!: any;
  headerItems: any[] = [];
  showDialog: boolean = false;
  LoanOfficerDialog: boolean = false;
  custId: any;
  brCode: any = null;
  currentLoanOfficer: string;
  serviceId: any = null;
  branchsList: any = null;
  loanOfficersList: any = null;
  newLoUsrNo: any = null;
  userSession!: LoginResponseModel;
  constructor(
    injector: Injector,
    private fundRequestService: FundingRequestService,
    public dialogService: DialogService,
    private fundService: FundingRequestService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-TRACK-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllFundsData();
    await this.getScreenPermissionOnStart();
    this.populateTableMenu();
    this.getAllLookups();
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );

    console.log(this.userSession);
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'FUND-QUERY-DATA',
        label: '',
        icon: 'pi pi-cog mx-2',
        visible: await this.getpermissionService().hasPermission('ADD'),
        command: () => {
          this.goToFundQueryData();
        },
      },
      {
        id: 'FUND-MOVE-STEP',
        label: '',
        icon: 'pi pi-refresh mx-2',
        visible: await this.getpermissionService().hasPermission('DELEGATE'),
        command: () => {
          this.goToFundMoveStep();
        },
      },
      {
        id: 'FUND-RESET',
        label: '',
        icon: 'pi pi-refresh mx-2',
        visible: await this.getpermissionService().hasPermission('RESET'),
        command: () => {
          this.fundReset();
        },
      },
      {
        id: 'LOAN-OFFICER_EDIT',
        label: '',
        icon: 'pi pi-user-edit mx-2',
        visible: await this.getpermissionService().hasPermission('UPDATE_LO'),
        command: () => {
          this.showLoanOfficerDialog();
        },
      },
      {
        id: 'UPDATE-REVIEWER',
        label: '',
        icon: 'pi pi-user-edit mx-2',
        visible: await this.getpermissionService().hasPermission('UPDATE_REVIEWER'),
        command: () => {
          this.showUpdateReviewerDialog();
        },
      },
      {
        id: 'UNFREEZED',
        label: '',
        icon: 'pi pi-user-edit mx-2',
        visible: await this.getpermissionService().hasPermission('UNFREEZED'),
        command: () => {
          this.showUnFreezedDialog();
        },
      },
    ];
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.translateHeaderMenuItems(
      this.headerItems,
      this.headerItems,
      this.messageTranslationPrefix
    );
  }

  toggleMenu(e: any, item: any) {
    this.selectedRow = item;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.tableMenu.toggle(e);
  }

  translateHeaderMenuItems(
    childeren: MenuItem[],
    outItem: any,
    translationPrefix = this.commonMessages
  ) {
    for (let item of childeren) {
      if (item.separator) continue;
      item.label = this.getTranslation().instant(`${translationPrefix}${item.id}`);
      if (item.items) {
        this.translateHeaderMenuItems(item.items, outItem);
      }
    }
    outItem = [...childeren];
  }

  getAllLookups() {
    //branchs list
    this.lookupService.getAllbranches().subscribe((data) => {
      this.branchsList = data.result;
    });
    //branchs list
  }

  getAllFundsData() {
    this.fundRequestService
      .findAllWorkFlowServices({
        serviceId: this.serviceId,
        brCode: this.brCode,
        custId: this.custId,
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result ?? [];
        this.rowTotalCount = data.result?.length;
      });
  }

  goToFundQueryData() {
    this.getRouter().navigate([`fund-track-query-data/${this.selectedRow.serviceId}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  goToFundMoveStep() {
    this.dialogService.open(FundTrackMoveStepComponent, {
      width: '65vw',
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      rtl: true,
      data: {
        ...this.selectedRow,
      },
    });
  }

  fundReset() {
    const request = {
      ticketId: this.selectedRow.ticketId,
    };
    this.fundRequestService
      .resetFund(request)
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllFundsData();
        } else if (data.status === FusionHttpStatus.STATUS_FAILURE) {
          this.getAllFundsData();
        } else {
          this.getAllFundsData();
        }
      });
  }

  showLoanOfficerDialog() {
    this.LoanOfficerDialog = true;
    this.currentLoanOfficer = this.selectedRow.loCodeName;
    this.lookupService
      .getAllUserByBranchCode(this.selectedRow.brcode)
      .pipe(untilDestroyed(this))
      .subscribe((response) => {
        this.loanOfficersList = response.result;
      });
  }

  showUpdateReviewerDialog() {
    this.dialogService.open(UpdateReviewerComponent, {
      width: '65vw',
      modal: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      rtl: true,
      data: {
        ...this.selectedRow,
      },
    });
  }
  showUnFreezedDialog() {
    let data = {
      amount: null,
      serviceId: this.selectedRow?.serviceId,
      prodType: this.selectedRow?.prodType,
      noOfksts: null,
      ticketId: this.selectedRow.ticketId,
      comment: null,
      stageId: null,
    };
    this.fundService
      .wfActionUnfreeze(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getRouter().navigate(['/funding-requests']);
        }
      });
  }

  search() {
    let data = {
      brCode: this.userSession.brCode === 1 ? null : this.userSession.brCode,
      custId: this.custId === '' || null ? null : this.custId,
      serviceId: this.serviceId === '' || null ? null : this.serviceId,
    };
    this.fundRequestService
      .findAllWorkFlowServices(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.tableData = data.result ?? [];
          this.rowTotalCount = data.result?.length;
          this.showDialog = false;
        } else {
          this.showDialog = true;
        }
      });
  }

  changeLoUser() {
    let data = {
      ticketId: this.selectedRow.ticketId,
      newUsrNo: this.newLoUsrNo,
    };
    this.fundRequestService
      .changeLoUser(data)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAllFundsData();
          this.LoanOfficerDialog = false;
        } else if (data.status === FusionHttpStatus.STATUS_FAILURE) {
          this.getAllFundsData();
          this.LoanOfficerDialog = false;
        } else {
          this.getAllFundsData();
          this.LoanOfficerDialog = false;
        }
      });
  }
}
