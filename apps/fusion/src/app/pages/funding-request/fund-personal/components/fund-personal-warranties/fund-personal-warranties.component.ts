import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Injector,
  Input,
  OnChanges,
  OnInit,
  QueryList,
  SimpleChanges,
  ViewChildren,
} from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { AddEditGuarBasicDataComponent } from '@fusionPages/funding-request/customer-basic-data/add-edit-guar-basic-data/add-edit-guar-basic-data.component';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { BanksModel } from '@microSharedLib/core/models/interfaace/Entity/BankModel.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CifService } from '@microSharedLib/services/cif.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DialogService } from 'primeng/dynamicdialog';
import { lastValueFrom } from 'rxjs';
import { LookupService } from '@microSharedLib/services/lookups.service';
import { FormAuthorityService } from '@fusionServices/form-authority.service';

@Component({
    selector: 'micro-finance-fund-personal-warranties',
    templateUrl: './fund-personal-warranties.component.html',
    styleUrls: ['./fund-personal-warranties.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalWarrantiesComponent
  extends FusionBase
  implements OnInit, OnChanges
{
  @ViewChildren('addGuarantorsButton') addGuarantorsButton: QueryList<
    ElementRef<HTMLButtonElement>
  >;

  currentLanguage: string = '';
  activeIndex: number = 0;
  guarantatorSeqLists: BanksModel[] = [];
  guarantatorTypeLists: any[] = [];
  guarantatorRelationLists: any[] = [];
  oldCustId: number;
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  /** @description used to check the two accordion tab and emable or disable based on the roles */
  @Input('buttonTabRoles') buttonTabRoles!: any;
  guarBtnsFlag = true;
  removeGuarantorsDisabled = false;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private cifService: CifService,
    private fundService: FundingRequestService,
    private dialogService: DialogService,
    private cdr: ChangeDetectorRef,
    private rejectionReasonsService: RejectionReasonsService,
    private formAuthorityService: FormAuthorityService,
    private lookupMangementService: LookupService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.VALIDATION.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isEditMode === 'UPDATE') {
      this.getGrantorsData();
      // this.getInkindGuarantees();
      this.cdr.detectChanges();
    }

    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this.setButtonReferences();
      this.rejectionReasonsService.guarBtns$
        .pipe(untilDestroyed(this))
        .subscribe((res) => {
          this.guarBtnsFlag = res;
        });
      this.rejectionReasonsService.removeGuarBtnState$
        .pipe(untilDestroyed(this))
        .subscribe((res) => {
          this.removeGuarantorsDisabled = res;
        });
    }
  }
  setButtonReferences() {
    const buttonRefs = {
      addGuarantorsButton: this.addGuarantorsButton.toArray(),
    };
    this.rejectionReasonsService.setButtonReferences(buttonRefs);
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

  getLookupOnStart() {
    this.lookupMangementService
      .getLookup('getGrantors', this.lookupService.getGrantors())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.guarantatorTypeLists = data;
      });

    this.lookupMangementService
      .getLookup('getGrantorSeq', this.lookupService.getGrantorSeq())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.guarantatorSeqLists = data;
      });

    this.lookupMangementService
      .getLookup('getGrantorRelation', this.lookupService.getGrantorRelation())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.guarantatorRelationLists = data.map((x) => ({
          ...x,
          codeId: parseInt(x.codeId),
        }));
      });
  }

  async getGrantorsData() {
    this.getGuarantorsArray.clear();
    try {
      const grantorsRes = (
        await lastValueFrom(
          this.fundService.getPersonalGuarantees(
            this.formInstance.get('fundInfo.serviceId').value
          )
        )
      ).result;

      if (grantorsRes.data && grantorsRes.data.length >= 0) {
        (grantorsRes.data as any[]).forEach((ele) => {
          this.getGuarantorsArray.push(
            this.getFormBuilder.group({
              grantIdno: [
                { value: ele.grantIdno, disabled: true },
                [Validators.required, CustomValidation.isValidNationalId],
              ],
              custName: [{ value: ele.grantFullName, disabled: true }],
              orderby: [String(ele.orderby).valueOf(), [Validators.required]],
              relationType: [Number(ele.relationType).valueOf(), [Validators.required]],
            })
          );
        });

        if (this.rejectionReasonsService.pervState === 'REFUSED') {
          this.rejectionReasonsService.disableAllForms();
          this.rejectionReasonsService.enableControls();
        } else {
          this.formAuthorityService.applyFormAuthority(
            this.formInstance,
            this.buttonTabRoles.enabledTabs
          );
        }
      }
    } catch (error) {
      console.error('Error fetching guarantors data:', error);
    }
    this.cdr.detectChanges();
  }
  async getInkindGuarantees() {
    try {
      // populate second array ink
      const grantRes = (
        await lastValueFrom(
          this.fundService.getSMEGuarantees(this.formInstance.get('custno').value)
        )
      ).result;
      if (grantRes.data) {
        this.getInkindGuaranteesArray.clear();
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
    } catch (error) {}
    this.cdr.detectChanges();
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
        grantIdno: [null, [Validators.required, CustomValidation.isValidNationalId]],
        custName: [{ value: '', disabled: true }],
        orderby: [null, [Validators.required]],
        relationType: [null, [Validators.required]],
      })
    );
  }
  limitLength(event: any, idx: number): void {
    const originalEvent = event.originalEvent; // Native input event
    const inputElement = originalEvent.target; // Access the underlying input element
    let value = inputElement.value;
    // Trim to 14 characters if necessary
    if (value.length > 14) {
      value = value.slice(0, 14);
      inputElement.value = value; // Update input's visible value
      this.getGuarantorsArray
        .at(idx)
        .get('grantIdno')
        ?.patchValue(value, { emitEvent: false }); // Sync with Angular form control
    }
  }
  async getCustomerNameById(e: any, idx: number) {
    const custId = this.getGuarantorsArray.at(idx).get('grantIdno').value;
    if (custId.toString().length != 14) return;
    if (this.oldCustId == custId) return;
    if (this.validateCustomerId(e, idx)) return;
    this.oldCustId = custId;
    try {
      let userIdno = String(this.getGuarantorsArray.at(idx).get('grantIdno').value);
      if (userIdno && this.getGuarantorsArray.at(idx).get('grantIdno').valid) {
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

  validateCustomerId(e: any, idx: any) {
    let userIdno = String(this.getGuarantorsArray.at(idx).get('grantIdno').value);
    if (userIdno == this.formInstance.get('fundInfo.idno').value) {
      this.getGuarantorsArray
        .at(idx)
        .get('grantIdno')
        .setErrors({ notEqualIdNumber: true });
      return true;
    } else {
      return false;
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
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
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
  openEditPopup(idx: any) {
    if (this.rejectionReasonsService.pervState !== 'REFUSED') return;
    if (!this.getGuarantorsArray.at(idx).get('grantIdno').value) return;
    this.showCustomerModal(idx, 'UPDATE');
  }
  showCustomeViewrModal(idx: number, mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'VIEW'): void {
    mode = 'VIEW';
    if (!this.getGuarantorsArray.at(idx).get('custName').value) {
      this.getAlertToaster().showToastError('', 'برجاء ادخال بينات العميل بشكل صحيح');
      return;
    }
    const ref = this.dialogService.open(AddEditGuarBasicDataComponent, {
      width: '75vw',
      height: '80vh',
      modal: true,
      rtl: true,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      data: {
        isModal: true,
        idno: this.getGuarantorsArray.at(idx).get('grantIdno').value,
        isEditMode: mode,
        isGuar: true,
        ticketId: this.formInstance.get('fundInfo.ticketId').value,
      },
      styleClass: 'p-2',
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {});
  }

  showCustomerModal(idx: number, mode: 'INSERT' | 'UPDATE' | 'VIEW' = 'VIEW') {
    if (this.getGuarantorsArray.at(idx).get('grantIdno').invalid) {
      this.getAlertToaster().showToastError('', 'برجاء ادخال رقم قومى صحيح');
      return;
    }
    if (this.getGuarantorsArray.at(idx).get('custName').value) mode = 'UPDATE';
    else mode = 'INSERT';

    const ref = this.dialogService.open(AddEditGuarBasicDataComponent, {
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
        isGuar: true,
        ticketId: this.formInstance.get('fundInfo.ticketId').value,
      },
      styleClass: 'p-3',
    });
    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (!data.cancel) {
        this.getGuarantorsArray
          .at(idx)
          .get('grantIdno')
          .patchValue(data.values.info.idNumber);

        this.cifService
          .getOneCustomerNameById(this.getGuarantorsArray.at(idx).get('grantIdno').value)
          .pipe(untilDestroyed(this))
          .subscribe((res) => {
            let custData = res.result[0];
            if (custData) {
              this.getGuarantorsArray.at(idx).get('custName').setValue(custData.fullname);
              this.saveGrantors();
            }
          });
      }
    });
  }
}
