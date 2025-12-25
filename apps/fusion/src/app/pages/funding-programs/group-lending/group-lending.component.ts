import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { Utils } from '@microSharedLib/shared/utils/Util';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { GroupLendingModalComponent } from './group-lending-modal/group-lending-modal.component';

export enum QueryByPersonOrCompany {
  PERSON = 1,
  COMPANY = 0,
}

@Component({
    selector: 'micro-finance-group-lending',
    templateUrl: './group-lending.component.html',
    styleUrls: ['./group-lending.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class GroupLendingComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  groupLendingForm!: FormGroup;
  groupList = [];
  userSession!: LoginResponseModel;
  list = [];
  groupService: any;
  constructor(
    injector: Injector,
    private fundingRequestService: FundingRequestService,
    private dialogService: DialogService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.GROUP-LENDING-PAGE.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.GROUP-LENDING-PAGE.VALIDATION.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.creategroupLendingForm();
    await this.getScreenPermissionOnStart();
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }
  getDataByGroupId() {
    let groupId = this.groupLendingForm.get('groupId').value;
    this.fundingRequestService
      .getOneGroupService(groupId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result[0]) {
          this.groupService = data.result[0];
          this.groupList = data.result[0].details;

          this.groupLendingForm.patchValue(data.result[0]);
        } else if (data.result.length == 0) {
          this.groupLendingForm.reset();
          this.groupList = [];
        }
      });
  }

  get formArray() {
    return this.groupLendingForm.get('details') as UntypedFormArray;
  }

  getDataArray() {
    return this.groupLendingForm.get('details') as UntypedFormArray;
  }

  addNewSlide() {
    let ref: DynamicDialogRef;
    ref = this.dialogService.open(GroupLendingModalComponent, {
      modal: true,
      rtl: true,
      closable: true,
      closeOnEscape: true,
      showHeader: false,
      width: '75vw',
      data: {
        data: this.groupService,
      },
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }
      if (!data.cancel && data.confirm) {
        data.data.forEach((x) => {
          this.groupList.push(x);
        });
      }
    });
  }

  creategroupLendingForm() {
    this.groupLendingForm = this.getFormBuilder.group({
      groupId: [null],
      branchName: [{ value: null, disabled: true }],
      loanName: [{ value: null, disabled: true }],
      totalDebts: [{ value: null, disabled: true }],
      debtDues: [{ value: null, disabled: true }],
      earlyPaymentRequired: [{ value: null, disabled: true }],
      kstAmt: [{ value: null, disabled: true }],
      noOfKsts: [{ value: '12', disabled: true }],
      remNoOfKst: [{ value: '0', disabled: true }],
      newNoOfKst: [{ value: '12', disabled: true }],
    });
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  deleteGroupList(index: any) {
    this.groupList.splice(index, 1);
  }

  save() {
    if (this.groupLendingForm.invalid) {
      this.groupLendingForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      let groupId = this.groupLendingForm.getRawValue().groupId;
      let details = this.groupList.map((x) => {
        return {
          keyPersonFlag: x.groupKeyPerson,
          serviceId: x.serviceId,
        };
      });
      let payload = {
        details: details,
        groupId: groupId,
      };
      this.fundingRequestService
        .updateGroupRequest(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
            this.getRouter().navigate(['/dashboard']);
          }
        });
    }
  }
}
