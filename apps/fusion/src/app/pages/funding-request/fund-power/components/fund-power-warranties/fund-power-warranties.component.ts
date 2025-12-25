import {
  Component,
  Injector,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { AddEditCustomerBasicDataComponent } from '@fusionPages/funding-request/customer-basic-data/add-edit-customer-basic-data/add-edit-customer-basic-data.component';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { BanksModel } from '@microSharedLib/core/models/interfaace/Entity/BankModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DialogService } from 'primeng/dynamicdialog';
import { lastValueFrom } from 'rxjs';
@Component({
    selector: 'micro-finance-fund-power-warranties',
    templateUrl: './fund-power-warranties.component.html',
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPowerWarrantiesComponent
  extends FusionBase
  implements OnInit, OnChanges
{
  currentLanguage: string = '';
  activeIndex: number = 0;
  guarantatorSeqLists: [] = [];
  guarantatorTypeLists: any[] = [];
  guarantatorRelationLists: any[] = [];
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  /** @description used to check the two accordion tab and emable or disable based on the roles */
  @Input('buttonTabRoles') buttonTabRoles!: any;

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private cifService: CifService,
    private fundService: FundingRequestService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      this.getLookupOnStart();
      this.getGrantorsData();
    }
  }

  ngOnInit(): void {
    this.getAppLanguage();
    if (this.isEditMode === 'INSERT') {
      this.getLookupOnStart();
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

  async getLookupOnStart() {
    let res = await lastValueFrom(this.lookupService.getGrantors());
    let grantSeq = await lastValueFrom(this.lookupService.getGrantorSeq());
    let grantRelation = await lastValueFrom(this.lookupService.getGrantorRelation());

    this.guarantatorSeqLists = grantSeq?.result;
    this.guarantatorTypeLists = res?.result;
    this.guarantatorRelationLists = grantRelation?.result.map((x) => {
      return {
        ...x,
        codeId: parseInt(x.codeId),
      };
    });
  }

  async getGrantorsData() {
    try {
      /// populate second array ink
      let grantRes = (
        await lastValueFrom(
          this.fundService.getSMEGuarantees(this.formInstance.get('custno').value)
        )
      ).result;
      if (grantRes.data) {
        this.getInkindGuaranteesArray.removeAt(0);
        (grantRes.data as any[]).forEach((ele, idx) => {
          this.getInkindGuaranteesArray.push(
            this.getFormBuilder.group({
              grantCode: [String(ele.grantCode).valueOf(), [Validators.required]],
              grantAmt: [ele.grantAmt, [Validators.required]],
              acceptRete: [ele.acceptRete, [Validators.required]],
              totalGrantAmt: [
                { value: (ele.grantAmt * ele.acceptRete) / 100, disabled: true },
              ],
              openDate: [
                moment(ele.openDate, 'DD/MM/YYYY', true).toDate(),
                [Validators.required],
              ],
              endDate: [
                moment(ele.endDate, 'DD/MM/YYYY', true).toDate(),
                [Validators.required],
              ],
            })
          );
        });
      }
      //// get grantors
      let grantorsRes = (
        await lastValueFrom(
          this.fundService.getPersonalGuarantees(
            this.formInstance.get('fundInfo.serviceId').value
          )
        )
      ).result;

      if (grantorsRes.data) {
        this.getGuarantorsArray.removeAt(0);
        (grantorsRes.data as any[]).forEach((ele, idx) => {
          this.getGuarantorsArray.push(
            this.getFormBuilder.group({
              grantCustNo: [ele.grantCustNo],
              grantIdno: [
                { value: ele.grantIdno, disabled: true },
                [Validators.required],
              ],
              custName: [{ value: ele.grantFullName, disabled: true }],
              orderby: [String(ele.orderby).valueOf()],
              relationType: [Number(ele.relationType).valueOf()],
            })
          );
        });
      }
    } catch (error) {}
  }

  get getGuarantorsArray() {
    return this.formInstance.get('guarantors') as FormArray;
  }

  removeGuarantorsItem(idx: number) {
    this.getGuarantorsArray.removeAt(idx);
  }

  addGuarantorsItem() {
    this.getGuarantorsArray.push(
      this.getFormBuilder.group({
        grantCustNo: [null],
        grantIdno: ['', [Validators.required, CustomValidation.isValidNationalId]],
        custName: [{ value: '', disabled: true }],
        orderby: [null],
        relationType: [null],
      })
    );
  }

  async getCustomerNameById(e: any, idx: number) {
    try {
      let userIdno = String(this.getGuarantorsArray.at(idx).get('grantIdno').value);
      if (userIdno && userIdno.length === 14) {
        let custData = (
          await lastValueFrom(this.cifService.getOneCustomerNameById(userIdno))
        ).result[0];

        if (custData) {
          this.getGuarantorsArray.at(idx).get('custName').setValue(custData.fullname);
        } else {
          this.getGuarantorsArray.at(idx).get('custName').setValue('');
          this.showCustomerModal(idx, 'INSERT');
        }
      }
    } catch (error) {
      this.getGuarantorsArray.at(idx).get('custName').setValue('');
      this.showCustomerModal(idx, 'INSERT');
    }
  }

  get getInkindGuaranteesArray() {
    return this.formInstance.get('inkindGuarantees') as FormArray;
  }

  removeInkindGuaranteesItem(idx: number) {
    this.getInkindGuaranteesArray.removeAt(idx);
  }

  addInkindGuaranteesItem() {
    this.getInkindGuaranteesArray.push(
      this.getFormBuilder.group({
        grantCode: ['', [Validators.required]],
        grantAmt: [0, [Validators.required]],
        acceptRete: [0, [Validators.required]],
        totalGrantAmt: [{ value: 0, disabled: true }],
        openDate: ['', [Validators.required]],
        endDate: ['', [Validators.required]],
      })
    );
  }

  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }

  saveGrantors() {
    if (this.getGuarantorsArray.invalid) {
      this.getGuarantorsArray.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const fundUserIdNo = this.formInstance.get('fundInfo.idno').value;
      const grantData = this.getGuarantorsArray.getRawValue();
      let grantIds = grantData.map((ele) => ele.grantIdno);
      if (grantIds.includes(fundUserIdNo)) {
        this.getAlertToaster().showToastError(
          '',
          this.Locz(`${this.messageTranslationPrefix}ADD-GRANTOR-ERROR`)
        );
        return;
      } else {
        let finalForm = {
          serviceId: this.formInstance.get('fundInfo.serviceId').value,
          data: grantData.map(({ custName, ...rest }) => rest),
        };

        this.fundService
          .updateGrantors(finalForm)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
              this.getAlertToaster().showToastSuccess(
                '',
                this.Locz(`${this.commonMessages}CREATED-TEXT`)
              );
            } else {
              this.getAlertToaster().showToastError(
                '',
                this.Locz(`${this.commonMessages}CREATED-ERROR-TEXT`)
              );
            }
          });
      }
    }
  }

  saveInKingGarantator() {
    if (this.getInkindGuaranteesArray.invalid) {
      this.getGuarantorsArray.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
      return;
    } else {
      const data = this.getInkindGuaranteesArray.getRawValue();
      let finalData = {
        custno: this.formInstance.get('custno').value,
        data: data
          .map(({ totalGrantAmt, ...rest }) => {
            return { ...rest };
          })
          .map((item: any) => {
            return {
              ...item,
              openDate: moment(item.openDate).format('MM/DD/YYYY'),
              endDate: moment(item.endDate).format('MM/DD/YYYY'),
            };
          }),
      };

      this.fundService
        .updateGuarantees(finalData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {});
    }
  }

  onPercentAmtChage(e: any, idx: number) {
    let amt = this.getInkindGuaranteesArray.at(idx).get('grantAmt').value;
    let percent = this.getInkindGuaranteesArray.at(idx).get('acceptRete').value;
    if (amt && percent) {
      this.getInkindGuaranteesArray
        .at(idx)
        .get('totalGrantAmt')
        .setValue((amt * percent) / 100);
    }
  }

  showCustomerModal(idx: number, mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'VIEW') {
    const ref = this.dialogService.open(AddEditCustomerBasicDataComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: false,
      closable: false,
      data: {
        isModal: true,
        idno: this.getGuarantorsArray.at(idx).get('grantIdno').value,
        isEditMode: mode,
      },
      styleClass: 'p-3',
    });
  }
}
