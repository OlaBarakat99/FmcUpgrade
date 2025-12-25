import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { AuthService } from '@microSharedLib/services/auth.service';
import { BranchesRequestsService } from '@microSharedLib/services/branches-requests.service';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import {
  basicUiControlsModel,
  basicUiFunctionModel,
  basicUiLookupModel,
  controlTypeEnum,
} from '@microSharedLib/shared/UI-Components/basic-ui-component/basic-ui.model';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { BranchRequest } from './branch-roles.interface';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
@Component({
    selector: 'micro-finance-branch-roles',
    templateUrl: './branch-roles.component.html',
    styleUrls: ['./branch-roles.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class BranchRolesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  currentSession!: any;
  branchRolesForm: FormGroup;
  controlsForTab1: basicUiControlsModel[];
  lookuparraylist: basicUiLookupModel;
  functionsObj: basicUiFunctionModel = {};
  constructor(
    injector: Injector,
    private authService: AuthService,
    private branchesRequestsService: BranchesRequestsService,
    private applicationLookupsService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.BRANCHES-ROLES-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.currentSession = this.authService.getSession();
    this.createbranchRolesForm();
    this.getParamsOnStart();
  }
  getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data && data['id']) {
          console.log(data['id']);
          this.branchRolesForm.controls['brcode'].patchValue(data['id']);
          this.getByBrcode();
        }
        // if (data['mode']) {
        //   this.isViewMode = true;
        //   this.branchRolesForm.disable({ emitEvent: true });
        // } else {
        //   this.isViewMode = false;
        // }
        this.controlsPopulate();
      });
  }
  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
    this.controlsPopulate();
  }
  createbranchRolesForm() {
    this.branchRolesForm = this.getFormBuilder.group({
      brcode: [null],
      collectionStatus: ['N'],
      collectionBrsStatus: ['N'],
      newRequestStatus: ['N', []],
      printClearance: ['N', []],
      maxTellerBoxAmount: [null, [Validators.required]],
      maxMainBoxAmount: [null, [Validators.required]],
      insuranceCreate: ['N', []],
      distributeNewLoans: ['N', []],
      applyOnAllBranches: ['N', []],
      addExpenses: ['N', []],
      addRevenue: ['N', []],
    });
  }

  getByBrcode() {
    const brcode = this.branchRolesForm.controls['brcode'].value;
    if (brcode) {
      this.applicationLookupsService
        .getBranchRoles({ brcode })
        .pipe()
        .subscribe((res) => {
          this.branchRolesForm.patchValue(res.result);
          this.branchRolesForm.get('applyOnAllBranches').setValue('N');
        });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/lookups/branches']);
  }

  save() {
    if (this.branchRolesForm.invalid) {
      this.branchRolesForm.markAllAsTouched();
      console.log(this.branchRolesForm.value);
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const formValues = this.branchRolesForm.getRawValue();

      this.applicationLookupsService
        .updateBranchRoles(formValues)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
  }
  controlsPopulate() {
    this.controlsForTab1 = [
      {
        id: 'maxMainBoxAmount',
        translationKey: 'MAX-MAIN-BOX-AMOUNT',
        formControlName: 'maxMainBoxAmount',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '6',
      },
      {
        id: '`maxTellerBoxAmount`',
        translationKey: 'MAX-TELLER-BOX-AMOUNT',
        formControlName: 'maxTellerBoxAmount',
        dataType: 'number',
        controlType: controlTypeEnum.Input,
        validationErrorList: ['required'],
        styleWidth: '6',
      },
      {
        id: 'collectionStatus',
        translationKey: 'COLLECTION-STATUS',
        formControlName: 'collectionStatus',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'collectionBrsStatus',
        translationKey: 'COLLECTION-BRS-STATUS',
        formControlName: 'collectionBrsStatus',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'newRequestStatus',
        translationKey: 'NEW-REQUEST-STATUS',
        formControlName: 'newRequestStatus',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'printClearance',
        translationKey: 'PRINT-CLEARANCE',
        formControlName: 'printClearance',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'insuranceCreate',
        translationKey: 'INSURANCE-CREATE',
        formControlName: 'insuranceCreate',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'distributeNewLoans',
        translationKey: 'DISTRIBUTE-NEW_LOANS',
        formControlName: 'distributeNewLoans',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },

      {
        id: 'addExpenses',
        translationKey: 'ADD-EXPENSES',
        formControlName: 'addExpenses',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'addRevenue',
        translationKey: 'ADD-REVENUE',
        formControlName: 'addRevenue',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
      {
        id: 'applyOnAllBranches',
        translationKey: 'APPLY-ALL-BRANCH',
        formControlName: 'applyOnAllBranches',
        dataType: 'text',
        controlType: controlTypeEnum.Switch,
        validationErrorList: ['required'],
        styleWidth: '4',
      },
    ];
    console.log(this.controlsForTab1);
  }
}
