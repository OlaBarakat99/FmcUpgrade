import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { GlCashModel } from '@microSharedLib/core/models/interfaace/Entity/GlCashModel.interface';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';

@Component({
    selector: 'micro-finance-gl-cash',
    templateUrl: './gl-cash.component.html',
    styleUrls: ['./gl-cash.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class GlCashComponent extends FusionBase implements OnInit {
  glCashLanguage: string = '';
  tableData: GlCashModel[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedGlCash!: any;
  headerItems: any[] = [];
  userSession!: LoginResponseModel;
  userSearchParams: { usrNameAr: string  ,usrNo: string ,brCode:string} = { usrNameAr: null ,usrNo: null , brCode:null};
  userRoles: string[];
  constructor(injector: Injector, private financeService: FinanceService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.GL-CASH-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    const screenRoles = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TREE as string
    );

    this.userRoles = screenRoles.screenRoles[0].SYSTEM_FINANCIAL_CONFIG_GLCASH_ITEM;
    this.getAppLanguage();
    this.getGlCashRequest();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
  }
  getGlCashRequest(){
    let boxType = null;
    if(this.userRoles.includes(FusionScreenRoles.MAIN_CASH)){
      boxType = 'M';
    } else if(this.userRoles.includes(FusionScreenRoles.TELLERS_CASH)){
      boxType = 'S'
    }else {
      boxType = null
    }

    this.getAllGlCash(boxType)
  }

  // getGlCashRequest() {
  //   let boxType = null;
  //   if (  await this.getpermissionService().hasPermission(FusionScreenRoles.TELLERS_CASH)) {
  //     boxType = 'S';
  //   }
  //   if (this.getpermissionService().hasPermission(FusionScreenRoles.MAIN_CASH)) {
  //     boxType = 'M';
  //   }
  //   if (this.getpermissionService().hasPermission(FusionScreenRoles.ALL_CASH)) {
  //     boxType = null;
  //   }
  //   this.getAllGlCash(boxType);
  // }
  getOneGlCashRequest() {
    let boxType = null;
    if (this.userRoles.includes(FusionScreenRoles.TELLERS_CASH)) {
      boxType = 'S';
    }else  if (this.userRoles.includes(FusionScreenRoles.MAIN_CASH)) {
      boxType = 'M';
    }else {
      boxType = null;
    }
    this.getOneGlCash(boxType);
  }
  getAppLanguage(): void {
    this.glCashLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.glCashLanguage = lang?.lang;
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
      });
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'UNLINK-USER-TEXT',
        label: '',
        icon: 'pi pi-trash mx-2',
        command: () => {
          this.deleteGlCash(this.selectedGlCash);
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.DELETE
        )),
        visible: await this.getpermissionService().hasPermission(
          FusionScreenRoles.DELETE
        ),
      },
      {
        id: 'TELLER-PERM-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.toTellerPerm();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
        visible: await this.getpermissionService().hasPermission(
          FusionScreenRoles.TELLER_ROLES
        ),
      },
      {
        id: 'TRANSFER-USR-TO-BR-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.toTransferUsr();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.ADD
        )),
        visible: await this.getpermissionService().hasPermission(
          FusionScreenRoles.MOVE_TELER
        ),
      },
      {
        id: 'VIEW-TEXT',
        label: '',
        icon: 'pi pi-eye mx-2',
        command: () => {
          this.viewGlCash();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.VIEW
        )),
        visible: await this.getpermissionService().hasPermission(FusionScreenRoles.VIEW),
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  async populateHeaderItems() {
    this.headerItems = [
      {
        id: 'EXPORT-PDF-TEXT',
        label: '',
        icon: 'pi pi-file-pdf mx-1',
        command: () => {
          this.exportToPdf();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      {
        id: 'EXPORT-EXCEL-TEXT',
        label: '',
        icon: 'pi pi-file-excel mx-1',
        command: () => {
          this.exportToExcel();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      {
        id: 'EXPORT-CSV-TEXT',
        label: '',
        icon: 'pi pi-file-excel mx-1',
        command: () => {
          this.exportToCsv();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      { separator: true },
      { label: 'HELP-TEXT', id: 'HELP-TEXT', icon: 'fa fa-question-circle mx-1' },
    ];
  }

  getAllGlCash(boxType?: any) {
    this.financeService
      .getAllCashBoxByBoxType(boxType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
        console.log(data.result)
      });
  }

  getOneGlCash(boxType: any) {
    const payload = {};
    this.userSearchParams.usrNo
      ? (payload['usrNo'] = this.userSearchParams.usrNo)
      : null;
    this.userSearchParams.usrNameAr
      ? (payload['usrNameAr'] = this.userSearchParams.usrNameAr)
      : null;
    this.userSearchParams.brCode
      ? (payload['brCode'] = this.userSearchParams.brCode)
      : null;
    this.financeService
      .getoneGlCash(payload, boxType)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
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

  toggleMenu(e: any, item: any) {
    this.selectedGlCash = item;
    console.log(this.selectedGlCash)
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  addGlCash() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  editGlCash() {
    this.getRouter().navigate([`edit/${this.selectedGlCash.usrNo}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  toTransferUsr() {
    this.getRouter().navigate([`./transfer-usr-to-br`], {
      relativeTo: this.getActivatedRoute(),
      
      queryParams: {
        oldBrCode: this.selectedGlCash.brCode,
        usrNameAr: this.selectedGlCash.usrNameAr,
        usrNameEn: this.selectedGlCash.usrNameEn,
        usrNo: this.selectedGlCash.usrNo,
      },
    });
  }
  toTellerPerm() {
    console.log(this.selectedGlCash);
    this.getRouter().navigate([`./teller-permissions`], {
      relativeTo: this.getActivatedRoute(),
      queryParams: {
        boxName: this.selectedGlCash.boxName,
        usrNameAr: this.selectedGlCash.usrNameAr,
        usrNameEn: this.selectedGlCash.usrNameEn,
        usrNo: this.selectedGlCash.usrNo,
        brNameEn: this.selectedGlCash.brNameEn,
        brNameAr: this.selectedGlCash.brNameAr,
        brCode: this.selectedGlCash.brCode,
        maxPayAmt: this.selectedGlCash.maxPayAmt,
        disbursementRole: this.selectedGlCash.disbursementRole,
        earlyPayRole: this.selectedGlCash.earlyPayRole,
      },
    });
  }
  viewGlCash() {
    this.getRouter().navigate([`view/${this.selectedGlCash.usrNo}/${'VIEW'}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }
  deleteGlCash(item: any) {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.commonMessages}CONFIRM-DELETE-TEXT`,
        `${this.commonMessages}YES-TEXT`,
        `${this.commonMessages}NO-TEXT`,
      ])
    ) as string[];
    this.confirmationService.confirm({
      message: trans[0],
      acceptLabel: trans[1],
      accept: () => {
        this.financeService
          .deleteGlCash(item)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data) {
              this.getAlertToaster().showToastSuccess('', 'GlCash Deleted Succefully');
              this.getGlCashRequest();
            }
          });
      },
      rejectLabel: trans[2],
      rejectButtonStyleClass: 'p-button-danger',
    });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-CODE`,
        `${this.messageTranslationPrefix}PDF-GL-CASH-NAME`,
      ])
    ) as string[];
    let objTrans = { usrNo: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({ usrNo: ele.usrNo, name: ele.boxName });
    });

    this.exportDataTableToPdf(
      ['usrNo', 'nameAr', 'nameEn'],
      [objTrans, ...pdfArray],
      'Gl Cash',
      'gl Cash'
    );
  }
  startSearch() {
    if (
      this.userSearchParams.usrNameAr != null &&
      this.userSearchParams.usrNameAr != '' ||
      this.userSearchParams.brCode != null &&
      this.userSearchParams.brCode != '' ||
      this.userSearchParams.usrNo != null &&
      this.userSearchParams.usrNo != '' 
    ) {
      this.getOneGlCashRequest();
    } else {
      this.getGlCashRequest();
    }
  }
  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'GlCash');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'GlCash');
  }
}
