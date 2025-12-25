import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import {
  FormGroup,
  UntypedFormArray,
} from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { IscoreService } from '@microSharedLib/services/iscore.service';
@Component({
    selector: 'micro-finance-client-accept-mesurments',
    templateUrl: './client-accept-mesurments.component.html',
    styleUrls: ['./client-accept-mesurments.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ClientAcceptMesurmentsComponent extends FusionBase implements OnInit {
  clientAcceptMesurmentsLanguage = '';
  usertransToList: any[] = [];
  isEditMode: 'INSERT' | 'UPDATE' = 'INSERT';
  clientAcceptMesurmentsForm!: FormGroup;
  currentSession!: any;
  YNList = [];
  statusList = [];
  getiScorerFieldsList = [];
  getiScorerFieldsOperatorsList = [];
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private iscoreService: IscoreService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CLIENT-ACCEPT-MESURMENTS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAllLookups();
    this.getAppLanguage();
    this.clientAcceptForm();
    await this.getScreenPermissionOnStart();
  }

  getAppLanguage(): void {
    this.clientAcceptMesurmentsLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.clientAcceptMesurmentsLanguage = lang?.lang;
      });
  }

  getAllLookups() {
    this.lookupService.getYesOrNoLookup().subscribe((data) => {
      this.YNList = data.result;
    });
    this.lookupService.getIscoreStatus().subscribe((data) => {
      this.statusList = data.result;
    });
    this.iscoreService.getiScorerFields().subscribe((data) => {
      this.getiScorerFieldsList = data.result;
    });
    this.iscoreService.getiScorerFieldsOperators().subscribe((data) => {
      this.getiScorerFieldsOperatorsList = data.result;
    });

    this.iscoreService.getiScoreValueParameter().subscribe((data) => {
      this.clientAcceptMesurmentsForm.patchValue(data.result[0]);

      this.getDomainsUserDataFormGroup().removeAt(0);
      data.result[0].iscoringCriteriaDetailsEntityList.forEach(
        (ele: any, idx: number) => {
          this.getDomainsUserDataFormGroup().push(
            this.getFormBuilder.group({
              batchId: [ele.batchId],
              fieldId: [ele.fieldId],
              opratorId: [ele.opratorId],
              value1: [ele.value1],
              value2: [ele.value2],
            })
          );
          this.filteropratorlist(idx);
        }
      );
    });
  }
  clientAcceptForm() {
    this.clientAcceptMesurmentsForm = this.getFormBuilder.group({
      iscoringCriteria: this.getFormBuilder.group({
        activeFlag: [null],
        status: [null],

        batchDescr: [null],
        batchId: [null],
        createdByUserno: [{ value: '', disabled: true }],
        createdDate: [{ value: '', disabled: true }],
        endDate: [null],
        lastUpdateDate: [{ value: '', disabled: true }],
        lastUpdateUserno: [null],
      }),
      iscoringCriteriaDetailsEntityList: this.getFormBuilder.array([
        this.getFormBuilder.group({
          batchId: [null],
          fieldId: [null],
          opratorId: [null],
          value1: [null],
          value2: [0],
        }),
      ]),
    });
  }

  clientAcceptArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        batchId: [data.batchId],
        fieldId: [data.fieldId],
        opratorId: [data.opratorId],
        value1: [data.value1],
        value2: [data.value2],
      });
    } else {
      return this.getFormBuilder.group({
        batchId: [null],
        fieldId: [null],
        opratorId: [null],
        value1: [null],
        value2: [0],
      });
    }
  }

  getDomainsUserDataFormGroup() {
    return this.clientAcceptMesurmentsForm.get(
      'iscoringCriteriaDetailsEntityList'
    ) as UntypedFormArray;
  }

  addclientAcceptDataArrayItem() {
    this.getDomainsUserDataFormGroup().push(this.clientAcceptArrayItem());
  }

  removeclientAcceptDataArrayItem(idx: number) {
    this.getDomainsUserDataFormGroup().removeAt(idx);
  }
  filteropratorlist(i) {
    const newiScorerFields = [];

    this.getiScorerFieldsOperatorsList.forEach((ele: any) => {
      if (
        ele.fieldId ==
        this.clientAcceptMesurmentsForm.value.iscoringCriteriaDetailsEntityList[i].fieldId
      ) {
        newiScorerFields.push(ele);
      }
    });
    this.getiScorerFieldsOperatorsList[i] = [];
    this.getiScorerFieldsOperatorsList[i].push(...newiScorerFields);
  }

  back() {
    this.getRouter().navigate(['/dashboard']);
  }

  save() {
    if (this.clientAcceptMesurmentsForm.invalid) {
      this.clientAcceptMesurmentsForm.markAllAsTouched();

      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const interestData = this.clientAcceptMesurmentsForm.getRawValue();
      this.iscoreService
        .iscoreCriteria(interestData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Created Successfully');
          }
        });
    }
  }
}
