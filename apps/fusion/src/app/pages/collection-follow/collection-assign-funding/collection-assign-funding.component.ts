import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CollectionService } from '@microSharedLib/services/collection.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-collection-assign-funding',
    templateUrl: './collection-assign-funding.component.html',
    styleUrls: ['./collection-assign-funding.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CollectionAssignFundingComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  ref: DynamicDialogRef;
  collectionForm!: FormGroup;
  collectionReassignForm!: FormGroup;
  userSession!: LoginResponseModel;
  tableData: [] = [];
  followCommentsTableData: [] = [];
  tableMenuActions: MenuItem[] = [];
  headerItems: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  isModal: boolean = false;
  stateList: any;
  daysLateList: any;
  assignToList: any;

  loanTypeList: any;
  selectedItem: any;
  ShowTable: boolean = false;
  showReassignDialog: boolean = false;
  ShowFollowCommentsDialog: boolean = false;
  closedFlagList: any;
  reasonFlagList: any;
  editObject: any;
  collectRegionList: any;
  usersList: any;
  isCollector: boolean = false;
  constructor(
    injector: Injector,
    private collectionService: CollectionService,
    public dialogService: DialogService,
    private lookupService: ApplicationLookupsService,
    private dialogRef: DynamicDialogRef
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.COLLECTION-ASSING-FUNDING-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createCollectionForm();
    this.getAllLookups();
    this.populateHeaderItems();
    this.populateTableMenu();
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'RE-ASSIGN-TEXT',
        label: '',
        icon: 'pi pi-replay mx-2',
        command: () => {
          this.reAssign();
        },
      },
      {
        id: 'DELETE-TEXT',
        label: '',
        icon: 'pi pi-trash mx-2',
        command: () => {
          this.deleteAssign();
        },
      },
      {
        id: 'ASSIGN-TO-LAWYER-TEXT',
        label: '',
        icon: 'pi pi-user mx-2',
        command: () => {
          this.assignToLawyer();
        },
      },
      {
        id: 'FOLLOW-COMMENTS-TEXT',
        label: '',
        icon: 'pi pi-comment mx-2',
        command: () => {
          this.followComments();
        },
      },
    ];
  }

  async populateHeaderItems() {
    this.headerItems = [
      {
        id: 'AUTO-ASSIGN-TO-TELLER-TEXT',
        label: '',
        icon: 'pi pi-user mx-2',
        command: () => {
          this.assignFundToTelle();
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

  assignFundToTelle() {
    this.collectionService
      .autoAssignFund()
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {});
  }

  translateHeaderMenuItems(
    childeren: MenuItem[],
    outItem: any,
    translationPrefix = this.messageTranslationPrefix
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
    this.selectedItem = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
      });
  }

  getAllLookups() {
    forkJoin([
      this.lookupService.getAllState(1, 1),
      this.collectionService.getCollectionDataByCatId('DAYS_LATE'),
      this.collectionService.getCollectionDataByCatId('ASSIGN_TO'),
      this.collectionService.getCollectionDataByCatId('STATE_FLAG'),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateList = data[0].result;
        this.daysLateList = data[1].result;
        this.assignToList = data[2].result;
        this.collectRegionList = data[3].result;
        // .map((x) => {
        //   return {
        //     ...x,
        //     codeId: parseInt(x.codeId),
        //   };
        // });
      });
  }

  onSearchClicked() {
    if (this.collectionForm.invalid) {
      this.collectionForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const collectionFormData = this.collectionForm.getRawValue();
      this.collectionService
        .getAllAssignedFunindData(collectionFormData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.tableData = data.result;
          this.rowTotalCount = data.result.length;
          this.ShowTable = true;
        });
    }
  }

  createCollectionForm() {
    this.collectionForm = this.getFormBuilder.group({
      stateCode: [null],
      lateSer: [null],
      collectorType: [null],
      closedFlag: [null],
      notes: [null],
      reasonFlag: [null],
      seq: [null],
    });
  }

  createCollectionReassignForm() {
    this.collectionReassignForm = this.getFormBuilder.group({
      collectorType: [null, Validators.required],
      collectorStateFlag: [null],
      usrNo: [null],
      noOfSrv: [{ value: null, disabled: true }],
      noOfSrvOutState: [{ value: null, disabled: true }],
    });
  }

  closeModal() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  hideEditDialog() {
    this.showReassignDialog = false;
    this.ShowFollowCommentsDialog = false;
  }

  collectorTypeChange() {
    let collectorType = this.collectionReassignForm.get('collectorType').value;
    if (collectorType == 2) this.isCollector = true;
    else this.isCollector = false;
  }

  changeCollectorStateFlag(event: any) {
    let stateCode = this.selectedItem.stateCode;
    let regionCode = this.selectedItem.regionId;
    if (event.value == 1) {
      this.collectionService
        .usersByCriteria({ stateCode: stateCode })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data?.status == 'SUCCESS') {
            this.usersList = data.result?.users;
          }
        });
    } else if (event.value == 2) {
      this.collectionService
        .usersByCriteria({ regionCode: regionCode })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data?.status == 'SUCCESS') {
            this.usersList = data.result?.users;
          }
        });
    }
  }

  changeCollectorUser(event: any) {
    this.collectionReassignForm
      .get('noOfSrv')
      .setValue(this.usersList.find((usr) => usr.usrNo == event.value).noOfSrv);
    this.collectionReassignForm
      .get('noOfSrvOutState')
      .setValue(this.usersList.find((usr) => usr.usrNo == event.value).noOfSrvOutState);
  }

  save() {
    if (this.collectionReassignForm.invalid) {
      this.collectionReassignForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let collectionReassignData: any;
      if (this.isCollector) {
        collectionReassignData = {
          collectorCode: this.collectionReassignForm.getRawValue().usrNo,
          collectorStateFlag:
            this.collectionReassignForm.getRawValue().collectorStateFlag,
          collectorType: this.collectionReassignForm.getRawValue().collectorType,
          serviceId: this.selectedItem.serviceId,
          usrNo: this.userSession?.usrno,
        };
      } else {
        collectionReassignData = {
          collectorCode: 0,
          collectorStateFlag: 0,
          collectorType: this.collectionReassignForm.getRawValue().collectorType,
          serviceId: this.selectedItem.serviceId,
          usrNo: this.userSession?.usrno,
        };
      }
      if (collectionReassignData) {
        this.collectionService
          .reAssignFunding(collectionReassignData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data?.status == 'SUCCESS') {
              this.getAlertToaster().showToastSuccess(
                '',
                'Reassign Collect Successfully'
              );
              this.hideEditDialog();
              this.onSearchClicked();
            }
          });
      }
    }
  }

  reAssign() {
    this.createCollectionReassignForm();
    this.showReassignDialog = true;
    this.isCollector = false;
  }

  deleteAssign() {
    this.collectionService
      .deleteAssign(this.selectedItem.serviceId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data?.status == 'SUCCESS') {
          this.getAlertToaster().showToastSuccess('', 'Assign Deleted');
          this.hideEditDialog();
          this.onSearchClicked();
        }
      });
  }

  assignToLawyer() {
    this.collectionService
      .assignToLawyer(this.selectedItem.serviceId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data?.status == 'SUCCESS') {
          this.getAlertToaster().showToastSuccess('', 'Assign To Lawyer Successfully');
          this.hideEditDialog();
          this.onSearchClicked();
        }
      });
  }

  followComments() {
    this.collectionService.getActionLog(this.selectedItem.serviceId).subscribe((data) => {
      this.followCommentsTableData = data?.result;
      if (data.result.length > 0) this.ShowFollowCommentsDialog = true;
      else this.ShowFollowCommentsDialog = false;
    });
  }
}
