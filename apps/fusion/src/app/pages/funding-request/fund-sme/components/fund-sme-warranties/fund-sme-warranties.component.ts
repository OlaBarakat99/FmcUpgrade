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
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { BanksModel } from '@microSharedLib/core/models/interfaace/Entity/BankModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-fund-sme-warranties',
    templateUrl: './fund-sme-warranties.component.html',
    styleUrls: ['./fund-sme-warranties.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundSmeWarrantiesComponent extends FusionBase implements OnInit, OnChanges {
  currentLanguage: string = '';
  activeIndex: number = 0;
  banksList: BanksModel[] = [];
  collateralTypes: any[] = [];
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  @Input('buttonTabRoles') buttonTabRoles!: any;
  guarantatorSeqLists: any = [];
  guarantatorTypeLists: any = [];
  minCheckDate = moment(new Date()).add(1, 'day').toDate();
  constructor(
    injector: Injector,
    private fundService: FundingRequestService,
    private lookupService: ApplicationLookupsService,
    private cifService: CifService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-SME-REQUEST.MESSAGES.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      this.getLookupOnStart();
      this.getAllBanckCheckData();
    }
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.getLookupOnStart();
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
    let bankRes = await lastValueFrom(this.lookupService.getAllBanks());
    this.guarantatorTypeLists = res.result;
    this.banksList = bankRes.result;
  }

  async getAllBanckCheckData() {
    try {
      const res = (
        await lastValueFrom(
          this.fundService.getSMEBankCheck(
            this.formInstance.get('fundInfo.serviceId').value
          )
        )
      ).result;
      // fill data with result
      if (res) {
        this.formInstance.get('guarantors.bankno').setValue(String(res.bankno).valueOf());
        if (res.data) {
          this.getBankCheckArray.removeAt(0);
          (res.data as any[]).forEach((ele, idx) => {
            this.getBankCheckArray.push(
              this.getFormBuilder.group({
                chequeNo: [ele.chequeNo, [Validators.required]],
                chequeDate: [
                  moment(ele.chequeDate, 'DD/MM/YYYY', true).toDate(),
                  [Validators.required],
                ],
                chequeAmt: [ele.chequeAmt, [Validators.required]],
                payedDate: [ele.payedDate],
                notes: [ele.notes],
                payedOprno: [ele.payedOprno],
                payedUsrno: [ele.payedUsrno],
              })
            );
          });
        }
      }
      /// populate second array ink
      let grantRes = (
        await lastValueFrom(
          this.fundService.getSMEGuarantees(this.formInstance.get('fundInfo.regNo').value)
        )
      ).result;
      if (grantRes.data && grantRes.data.length > 0) {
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
      } else {
        this.getBankCheckArray.push(
          this.getFormBuilder.group({
            chequeNo: ['', [Validators.required]],
            chequeDate: ['', [Validators.required]],
            chequeAmt: [0, [Validators.required]],
            payedDate: [null],
            notes: [null],
            payedOprno: [null],
            payedUsrno: [null],
          })
        );
      }
    } catch (error) {
      this.getAlertToaster().showToastError('', 'Cannot fetch data, please try again');
    }
  }

  get getBankCheckArray() {
    return this.formInstance.get('guarantors.data') as FormArray;
  }

  removeBankCheckItem(idx: number) {
    this.getBankCheckArray.removeAt(idx);
  }

  addBankCheckItem() {
    if (this.getBankCheckArray.at(this.getBankCheckArray.length - 1).invalid) {
      this.getBankCheckArray.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      this.getBankCheckArray.push(
        this.getFormBuilder.group({
          chequeNo: ['', [Validators.required]],
          chequeDate: ['', [Validators.required]],
          chequeAmt: [0, [Validators.required]],
          payedDate: [null],
          notes: [null],
          payedOprno: [null],
          payedUsrno: [null],
        })
      );
    }
  }

  async getCustomerNameById(e: any, idx: number) {
    let val = String(this.getBankCheckArray.at(idx).get('grantIdno').value);
    if (val && val.length === 14) {
      let custData = (await lastValueFrom(this.cifService.getCustomerByIdno(val))).result;

      if (custData) {
        this.getBankCheckArray.at(idx).get('custName').setValue(custData.info.fullname);
      } else {
        this.getBankCheckArray.at(idx).get('custName').setValue('');
      }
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
        totalGrantAmt: [{ value: 0, disabled: true }], // TODO remove on save
        openDate: ['', [Validators.required]],
        endDate: ['', [Validators.required]],
      })
    );
  }

  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }

  saveBankCheck() {
    if (this.formInstance.get('guarantors').invalid) {
      this.formInstance.get('guarantors').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
      return;
    } else {
      const bankData = this.formInstance.get('guarantors').getRawValue();
      const finalForm = {
        ...bankData,
        data: this.getBankCheckArray.getRawValue().map((ele) => {
          return { ...ele, chequeDate: moment(ele.chequeDate).format('DD/MM/YYYY') };
        }),
        serviceId: this.formInstance.get('fundInfo.serviceId').value,
      };

      this.fundService
        .updateSmeBankCheck(finalForm)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'saved Succefully');
          } else {
            this.getAlertToaster().showToastError('', 'Please try to save again');
          }
        });
    }
  }

  saveInKingGarantator() {
    if (this.getInkindGuaranteesArray.invalid) {
      this.getInkindGuaranteesArray.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        'Pleae fille inkind guarantors required values'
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
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'saved Succefully');
          } else {
            this.getAlertToaster().showToastError('', 'Please try to save again');
          }
        });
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
}
