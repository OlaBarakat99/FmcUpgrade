import { Component, Injector, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ServiceQueryService } from '@microSharedLib/services/service-query.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import {
  BranchInformation,
  IScoreInformation,
  MicroFinancialStudyData,
  OperationInformation,
  OrgInformation,
} from './fin-study-inquiry-modal.interface';
import { dynamicPopUpTabs } from '@microSharedLib/shared/UI-Components/dynamic-popup-readonly/dynamic-popup-readonly.interface';

@Component({
    selector: 'micro-finance-fin-study-inquiry-modal',
    templateUrl: './fin-study-inquiry-modal.component.html',
    styleUrls: ['./fin-study-inquiry-modal.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FinStudyInquiryModalComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  MicroFinancialStudyData: MicroFinancialStudyData = new MicroFinancialStudyData();
  selectedRow: any;
  constructor(
    injector: Injector,
    private serviceQuery: ServiceQueryService,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUND-SERVICE-QUERY.MESSAGES.';
    console.log(this.messageTranslationPrefix)
  }

  ngOnInit(): void {
    this.getAppLanguage();
    if (this.dialogConfig.data) {
      this.selectedRow = this.dialogConfig.data.queryItem;
      this.getMicroFinancialStudy();
    }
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
  }
  getMicroFinancialStudy() {
    this.serviceQuery
      .getMicroFinancialStudy(this.selectedRow.custno, this.selectedRow.serviceId)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result.length) {
          const result = data.result[0];
          this.createPageTabs(result);
        }
      });
  }
  createPageTabs(result): void {
    this.getInformationQueryData(
      result,
      [
        { type: BranchInformation, key: 'branchInformation' },
        { type: OrgInformation, key: 'orgInformation' },
        { type: OperationInformation, key: 'operationInformation' },
        { type: IScoreInformation, key: 'iScoreInformation' },
      ],
      'microFinancialStudyTab'
    );
  }

  getInformationQueryData(result, objTypes, queryObjKey): void {
    const query = {};
    objTypes.forEach(({ type, key }) => {
      const obj = new type();
      this.getObjData(obj, result);
      query[key] = obj;
    });
    if (query) this.MicroFinancialStudyData[queryObjKey] = query;
  }

  getObjData(obj, data): any {
    const objKeys = Object.keys(obj);
    objKeys.forEach((key) => {
      if (data.hasOwnProperty(key)) {
        obj[key] = data[key];
      }
    });
    return obj;
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }
}
