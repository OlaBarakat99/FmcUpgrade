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
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { lastValueFrom } from 'rxjs';
import { LookupService } from '@microSharedLib/services/lookups.service';
import { FormAuthorityService } from '@fusionServices/form-authority.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-fund-personal-guar-visit',
    templateUrl: './fund-personal-guar-visit.component.html',
    styleUrls: ['./fund-personal-guar-visit.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class FundPersonalGuarVisitComponent
  extends FusionBase
  implements OnInit, OnChanges
{
  @ViewChildren('addGuarantorsButton') addGuarantorsButton: QueryList<
    ElementRef<HTMLButtonElement>
  >;

  currentLanguage: string = '';
  activeIndex: number = 0;
  visitStatusList: any[] = [];
  @Input('formInstance') formInstance: FormGroup;
  @Input('isEditMode') isEditMode: 'INSERT' | 'UPDATE';
  /** @description used to check the two accordion tab and emable or disable based on the roles */
  @Input('buttonTabRoles') buttonTabRoles!: any;
  guarantorsVisitForm: FormGroup;
  removeGuarantorsDisabled = false;
  userSession!: LoginResponseModel;
  appDate: Date;
  todayDate: any;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private fundService: FundingRequestService,
    private cdr: ChangeDetectorRef,
    private rejectionReasonsService: RejectionReasonsService,
    private lookupMangementService: LookupService,
    private formAuthorityService: FormAuthorityService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.MESSAGES.';
    this.validationTranslationPrefix = 'PAGES.FUNDING-PERSONAL-REQUEST.VALIDATION.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['buttonTabRoles'] && this.guarantorsVisitForm) {
      this.applyFormAuthority();
    }
    if (this.isEditMode === 'UPDATE') {
      this.getGrantorsData();
    }
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.appDate = this.parseDate(this.userSession.appDate);
    this.createGuarVisitForm();
    this.todayDate = new Date();
    this.getAppLanguage();
    this.getLookupOnStart();
    this.guarantorsVisitForm
      .get('serviceId')
      .patchValue(this.formInstance.get('fundInfo.serviceId').value);

    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this.rejectionReasonsService.setguarVisitform(this.guarantorsVisitForm);
      this.rejectionReasonsService.disableAllForms();
      this.cdr.detectChanges();
    } else {
      if (this.buttonTabRoles?.enabledTabs) {
        this.applyFormAuthority();
      }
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
  createGuarVisitForm() {
    this.guarantorsVisitForm = this.getFormBuilder.group({
      serviceId: [null],
      guarantorsVisit: this.getFormBuilder.array([
        this.getFormBuilder.group({
          custId: [{ value: '', disabled: true }],
          custNames: [{ value: '', disabled: true }],
          custNo: [null],
          address: [
            null,
            [
              Validators.required,
              CustomValidation.startWithSpace,
              CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
            ],
          ],
          approval: [null, [Validators.required]],
          entryDate: [null, []],
          notes: [
            null,
            [
              Validators.required,
              CustomValidation.startWithSpace,
              CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
            ],
          ],
          seq: [null, []],
          visitDate: [this.getAppDate(), [Validators.required]],
        }),
      ]),
    });
  }
  getAppDate() {
    const [day, month, year] = this.userSession.appDate.split('/').map(Number);
    const dateObject = new Date(year, month - 1, day);
    return dateObject;
  }
  async getLookupOnStart() {
    this.lookupMangementService
      .getLookup('getVisitStatus', this.lookupService.getVisitStatus())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.visitStatusList = data;
      });
  }

  parseDate(dateString: string): Date | null {
    const [day, month, year] = dateString.split('/').map(Number);
    if (!day || !month || !year) {
      return null;
    }
    return new Date(year, month - 1, day);
  }

  async getGrantorsData() {
    try {
      const grantorsRes = (
        await lastValueFrom(
          this.fundService.getPersonalGuaranteesVisits(
            this.formInstance.get('fundInfo.serviceId').value
          )
        )
      ).result;

      if (grantorsRes.guarantorsVisit && grantorsRes.guarantorsVisit.length) {
        this.getGuarantorsArray.clear();
        (grantorsRes.guarantorsVisit as any[]).forEach((ele, idx) => {
          this.getGuarantorsArray.push(
            this.getFormBuilder.group({
              custId: [{ value: ele.custId, disabled: true }],
              custNames: [{ value: ele.custNames, disabled: true }],
              custNo: [ele.custNo],
              address: [
                ele.address,
                [
                  Validators.required,
                  CustomValidation.startWithSpace,
                  CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
                ],
              ],
              approval: [ele.approval, [Validators.required]],
              entryDate: [ele.entryDate, []],
              notes: [
                ele.notes,
                [
                  Validators.required,
                  CustomValidation.startWithSpace,
                  CustomValidation.isFirstLetterEnglishArabicAlphaNumeric,
                ],
              ],
              seq: [ele.seq, []],
              visitDate: [ele.visitDate ?? this.getAppDate(), [Validators.required]],
            })
          );
        });

        this.formAuthorityService.applyFormAuthority(
          this.guarantorsVisitForm,
          this.buttonTabRoles.enabledTabs
        );
        if (this.rejectionReasonsService.pervState === 'REFUSED') {
          this.rejectionReasonsService.disableAllForms();
          this.rejectionReasonsService.enableControls();
        }
      }
    } catch (error) {
      console.error('Error loading guarantors data:', error);
    }
    this.cdr.detectChanges();
  }
  get getGuarantorsArray() {
    return this.guarantorsVisitForm.get('guarantorsVisit') as FormArray;
  }

  removeGuarantorsItem(idx: number) {
    this.getGuarantorsArray.removeAt(idx);
  }

  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }

  saveGrantors() {
    if (this.guarantorsVisitForm.invalid) {
      this.guarantorsVisitForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const finalForm = this.guarantorsVisitForm.getRawValue();
      finalForm.guarantorsVisit.forEach((ele) => {
        if (ele.visitDate instanceof Date) {
          ele.visitDate = moment(ele.visitDate).format('DD/MM/YYYY');
        }
      });
      this.fundService
        .updateGrantorsVisit(finalForm)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {});
    }
  }
  ngOnDestroy() {
    this.rejectionReasonsService.setguarVisitform(null);
  }

  private applyFormAuthority(): void {
    if (!this.guarantorsVisitForm || !this.buttonTabRoles?.enabledTabs) {
      return;
    }

    setTimeout(() => {
      this.formAuthorityService.applyFormAuthority(
        this.guarantorsVisitForm,
        this.buttonTabRoles.enabledTabs
      );

      this.cdr.detectChanges();
    });
  }
}
