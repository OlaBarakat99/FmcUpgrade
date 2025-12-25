import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin } from 'rxjs';
import { LookupService } from '@microSharedLib/services/lookups.service';

@Component({
    selector: 'micro-finance-add-edit-organization',
    templateUrl: './add-edit-organization.component.html',
    styleUrls: ['./add-edit-organization.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditOrganizationComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  organizationForm!: FormGroup;
  userSession!: LoginResponseModel;
  organizationTypesList!: any;
  econCode1List!: any;
  econCode2List!: any;
  econCode3List!: any;
  nationalitiesList!: any;
  stateCodeList!: any;
  cityCodeList!: any;
  villagecodeList!: any;
  companyCategoryList: any[];
  placeTypes: any[];
  placeOwnerships: any[];
  ///<< this props used if component open from modal >>///
  isModal: boolean = false;
  activeIndex: number = 0;
  appDate: Date;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private financialPoliciesService: FinancialPoliciesService,
    private dialogConfig: DynamicDialogConfig,
    private rejectionReasonsService: RejectionReasonsService,
    private dialogRef: DynamicDialogRef,
    private lookupMangementService: LookupService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ORGANIZATION-ADD-EDIT-PAGE.MESSAGES.';
  }
  ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createOrgForm();
    this.getParamsOnStart();
    this.getDialogInfo();
    this.appDate = this.convertDate(this.userSession.appDate);
    this.appDate.setDate(this.appDate.getDate() + 1);
    if (this.dialogConfig.data && this.dialogConfig.data.isModal) {
      this.isModal = true;
      this.isEditMode = 'INSERT';
      if (this.dialogConfig.data.orgId) {
        this.isEditMode = 'UPDATE';
      }
      this.organizationForm.get('custIdno').setValue(this.dialogConfig.data.idno);
    }
    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this.rejectionReasonsService.setOrgForm(this.organizationForm);
    }
    this.getFormValueChanges();
  }
  getFormValueChanges() {
    this.organizationForm
      .get('econCode1')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeEconCode1(data);
      });
    this.organizationForm
      .get('econCode2')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeEconCode2(data);
      });
    this.organizationForm
      .get('address')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeDetailedAddress();
      });

    this.organizationForm
      .get('regNo')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        const regExpDateControl = this.organizationForm.get('regExpDate');
        const regIssueDateControl = this.organizationForm.get('regIssueDate');

        if (data) {
          // Add the validator dynamically
          regExpDateControl.setValidators([
            CustomValidation.mustBeBiggerThanAppDate(
              this.convertDate(this.userSession.appDate)
            ),
          ]);
          regIssueDateControl.setValidators([
            CustomValidation.mustBeSmallerThanAppDate(
              this.convertDate(this.userSession.appDate)
            ),
          ]);
        } else {
          // Remove the validator dynamically
          regExpDateControl.clearValidators();
          regIssueDateControl.clearValidators();
        }
        // Update the validation state
        regExpDateControl.updateValueAndValidity();
        regIssueDateControl.updateValueAndValidity();
      });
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

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['id']) {
          let allData = (
            await this.financialPoliciesService.getOneOrg(data['id']).toPromise()
          )?.result;

          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.organizationForm.disable({ emitEvent: false });
            this.getEconData(allData);
            this.getStateData(allData);
            this.populateBasicData(allData);
            allData.cifCustOrgPartners
              .get('cifCustOrgPartners')
              .controls.forEach((ele: any) => {
                ele.disable({ emitEvent: true });
              });
          } else {
            this.getStateData(allData);
            this.getEconData(allData);
            this.isEditMode = 'UPDATE';
            this.populateBasicData(allData);
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  async getDialogInfo() {
    if (this.dialogConfig.data && this.dialogConfig.data.isModal) {
      let idNo = this.dialogConfig?.data?.orgId;
      const fullName = this.dialogConfig?.data?.fullName;
      if (this.dialogConfig.data.ticketId)
        this.organizationForm
          .get('ticketId')
          .patchValue(this.dialogConfig?.data?.ticketId);
      this.organizationForm.get('orgOwenrName').patchValue(fullName);
      this.isModal = true;
      if (this.dialogConfig.data.isEditMode === 'INSERT') {
        this.isEditMode = 'INSERT';
      } else if (this.dialogConfig.data.isEditMode === 'UPDATE') {
        let data = (await this.financialPoliciesService.getOneOrg(idNo).toPromise())
          ?.result;
        await this.getStateData(data);
        await this.getEconData(data);
        this.populateBasicData(data);
        this.isEditMode = 'UPDATE';
      } else if (this.dialogConfig.data.isEditMode === 'VIEW') {
        let data = (await this.financialPoliciesService.getOneOrg(idNo).toPromise())
          ?.result;
        this.getStateData(data);
        await this.getEconData(data);
        this.populateBasicData(data);
        this.isEditMode = 'VIEW';
        this.organizationForm.disable({ emitEvent: false });
        if (data.length > 0) {
          data.cifCustOrgPartners
            .get('cifCustOrgPartners')
            .controls.forEach((ele: any) => {
              ele.disable({ emitEvent: true });
            });
        }
      } else {
        let data = (await this.financialPoliciesService.getOneOrg(idNo).toPromise())
          ?.result;
        // this.getStateData(data);
        this.populateBasicData(data);
        this.isEditMode = 'VIEW';
      }
    }
  }

  async getStateData(orgData: any) {
    let countryCode = this.userSession.countryId;
    this.lookupMangementService
      .getSessionLookup(
        `getAllCity_${countryCode}_${orgData.address?.stateCode}`,
        this.lookupService.getAllCity(
          orgData.address?.regionId,
          countryCode,
          orgData.address?.stateCode
        )
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.cityCodeList = data;
      });

    this.lookupMangementService
      .getSessionLookup(
        `getAllVillage_${countryCode}_${orgData.address?.stateCode}_${orgData.address?.cityCode}`,
        this.lookupService.getAllVillage(
          orgData.address?.regionId,
          countryCode,
          orgData.address?.stateCode,
          orgData.address?.cityCode
        )
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.villagecodeList = data;
      });
  }
  async getEconData(orgData: any) {
    console.log(orgData, 'org');
    this.lookupMangementService
      .getSessionLookup(
        `getAllEconomySectorLevel2WithParam_${orgData.econCode1}`,
        this.lookupService.getAllEconomySectorLevel2WithParam(orgData.econCode1)
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.econCode2List = data;
      });

    this.lookupMangementService
      .getSessionLookup(
        `getAllEconomySectorLevel3WithParam_${orgData.econCode1}_${orgData.econCode2}`,
        this.lookupService.getAllEconomySectorLevel3WithParam(
          orgData.econCode1,
          orgData.econCode2
        )
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.econCode3List = data;
      });
  }
  populateBasicData(orgData: any) {
    if (orgData) {
      this.organizationForm.patchValue(orgData, { emitEvent: false });
      this.organizationForm.get('placeType').patchValue(String(orgData.placeType));
      this.organizationForm
        .get('placeOwnership')
        .patchValue(String(orgData.placeOwnership));

      orgData?.cifCustOrgPartners?.forEach((ele: any) => {
        this.getPartnerArray().push(
          this.getFormBuilder.group({
            idno: [ele.idno],
            name: [ele.name],
            nationCode: [ele.nationCode],
            orgId: [ele.orgId],
            partnerRatio: [ele.partnerRatio],
            partnerAmt: [ele.partnerAmt],
            role: [ele.role],
            bod: [ele.bod],
          })
        );
      });
    }
  }

  getAllLookups() {
    //organization types
    this.lookupMangementService
      .getLookup(
        'getOneBasicData_CIF_ORG_TYPE',
        this.lookupService.getOneBasicData('CIF_ORG_TYPE')
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.organizationTypesList = data.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });

    // Economic types

    this.lookupMangementService
      .getLookup('getAllEconomySector', this.lookupService.getAllEconomySector())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.econCode1List = data;
      });

    // Company category
    this.lookupMangementService
      .getLookup('getCompanyCategory', this.lookupService.getCompanyCategory())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.companyCategoryList = data;
      });

    // Nationalities List
    this.lookupMangementService
      .getLookup(
        'getOneBasicData_CIF_NATION_CODE',
        this.lookupService.getOneBasicData('CIF_NATION_CODE')
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.nationalitiesList = data.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });

    // Place Type List
    this.lookupMangementService
      .getLookup('getPlaceType', this.lookupService.getPlaceType())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.placeTypes = data;
      });

    // Place Ownership List
    this.lookupMangementService
      .getLookup('getPlaceOwnership', this.lookupService.getPlaceOwnership())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.placeOwnerships = data;
      });

    // Keep original address lookups
    this.lookupMangementService
      .getLookup('getAllState', this.lookupService.getAllState(1, 1))
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateCodeList = data;
      });
  }

  onStateChange(e: any) {
    this.organizationForm.get('address').get('cityCode').reset();
    this.organizationForm.get('address').get('villageCode').reset();
    this.cityCodeList = [];
    this.villagecodeList = [];
    ////
    let stateObj = this.stateCodeList.find((ele) => ele.stateId === e.value);
    this.lookupMangementService
      .getSessionLookup(
        `getAllCity_${this.organizationForm.get('address.countryCode')?.value}_${
          this.organizationForm.get('address.stateCode')?.value
        }`,
        this.lookupService.getAllCity(
          stateObj.regionId,
          this.organizationForm.get('address.countryCode')?.value,
          this.organizationForm.get('address.stateCode')?.value
        )
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.cityCodeList = data;
      });
    this.organizationForm.get('address').get('regionId').setValue(stateObj.regionId);
  }

  onCityChange(e: any) {
    this.organizationForm.get('address').get('villageCode').reset();
    this.villagecodeList = [];

    let cityObj = this.cityCodeList.find((ele) => ele.cityId === e.value);
    this.lookupMangementService
      .getSessionLookup(
        `getAllVillage_${this.organizationForm.get('address.countryCode')?.value}_${
          this.organizationForm.get('address.stateCode')?.value
        }_${this.organizationForm.get('address.cityCode')?.value}`,
        this.lookupService.getAllVillage(
          cityObj.regionId,
          this.organizationForm.get('address.countryCode')?.value,
          this.organizationForm.get('address.stateCode')?.value,
          this.organizationForm.get('address.cityCode')?.value
        )
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.villagecodeList = data;
      });
  }

  changeCustIdno(event: any) {
    this.organizationForm.get('orgOwenrName').reset();
    if (typeof event == 'string' || typeof event == 'number') {
      this.financialPoliciesService
        .getCustomerFullName(event)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result)
            this.organizationForm
              .get('orgOwenrName')
              .setValue(data.result.length > 0 ? data.result[0].fullname : '');
        });
    } else if (typeof event == 'object') {
      this.financialPoliciesService
        .getCustomerFullName(event)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.result)
            this.organizationForm
              .get('orgOwenrName')
              .setValue(data.result.length > 0 ? data.result[0].fullname : '');
        });
    }
  }

  changeEconCode1(event) {
    this.organizationForm.get('econCode2').reset();
    this.organizationForm.get('econCode3').reset();
    if (typeof event == 'number') {
      this.lookupMangementService
        .getSessionLookup(
          `getAllEconomySectorLevel2WithParam_${event}`,
          this.lookupService.getAllEconomySectorLevel2WithParam(event)
        )
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.econCode2List = data;
        });
    }
  }

  changeEconCode2(event) {
    this.organizationForm.get('econCode3').reset();
    if (typeof event == 'number') {
      let econCode1 = this.organizationForm.get('econCode1').value;
      this.lookupMangementService
        .getSessionLookup(
          `getAllEconomySectorLevel3WithParam_${econCode1}_${event}`,
          this.lookupService.getAllEconomySectorLevel3WithParam(econCode1, event)
        )
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.econCode3List = data;
        });
    }
  }

  createOrgForm() {
    this.organizationForm = this.getFormBuilder.group({
      ticketId: [-99],
      address: this.getFormBuilder.group({
        addMark: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpecialCharacter
          ],
        ],
        addTxt: [
          { value: null, disabled: true },
          [Validators.required, CustomValidation.isnumericAndBiggerThanZero],
        ],
        buildingNo: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpecialCharacter
          ],
        ],
        regionId: [null],
        cityCode: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isnumericAndBiggerThanZero,
          ],
        ],
        countryCode: [this.userSession.countryId],
        flatno: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpecialCharacter,
            CustomValidation.isnumeric
          ],
        ],
        floorNo: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpecialCharacter,
            CustomValidation.isnumeric
          ],
        ],
        postCode: [
          null,
          [
            Validators.maxLength(6),
            CustomValidation.startWithSpace,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpecialCharacter
          ],
        ],
        stateCode: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isnumericAndBiggerThanZero,
          ],
        ],
        street: [
          null,
          [
            Validators.required,
            CustomValidation.startWithSpace,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpecialCharacter
          ],
        ],
        villageCode: [null, [Validators.required, CustomValidation.startWithSpace]],
      }),
      cifCustOrgPartners: this.getFormBuilder.array([
        this.getFormBuilder.group({
          idno: [null, [CustomValidation.isValidNationalId]],
          name: [null, [CustomValidation.isArabicOnly]],
          nationCode: [null],
          orgId: [null],
          partnerRatio: [null],
          partnerAmt: [null],
          role: [null],
          bod: [null],
        }),
      ]),
      contactName: [
        { value: null, disabled: false },
        [
          Validators.required,
          CustomValidation.isAlphaOnly,
          CustomValidation.startWithSpace,
        ],
      ],
      contactPhone: [null, [Validators.required, CustomValidation.startWith01Validator]],
      countEmployees: [0, [Validators.required,CustomValidation.startWithSpecialCharacter]],
      custIdno: [
        { value: null, disabled: true },
        [Validators.required, CustomValidation.isValidNationalId],
      ],
      placeType: [null, [Validators.required]],
      placeOwnership: [null, [Validators.required]],
      placeNoOfYears: [null, [Validators.required, CustomValidation.isnumeric]],
      econCode1: [null, [Validators.required]],
      econCode2: [null, [Validators.required]],
      econCode3: [null, [Validators.required]],
      orgCapital: [0, [Validators.required]],
      orgId: [{ value: null, disabled: true }, [Validators.required]],
      orgName: [null, [Validators.required, CustomValidation.startWithSpace, CustomValidation.startWithSpecialCharacter]],
      orgDescr: [null, [Validators.required, CustomValidation.isAlphaOnly, CustomValidation.startWithSpace]],
      orgOwenrName: [{ value: null, disabled: true }, [Validators.required]],
      contactEmail: [null, [CustomValidation.isEmail]],
      orgType: [null, [Validators.required]],
      phone1: [null, [CustomValidation.startWith01Validator]],
      phone2: [null, [CustomValidation.startWith0Validator]],
      practiceStartDate: [this.userSession.appDate, [Validators.required]],
      regExpDate: [this.userSession.appDate],
      regIssueDate: [this.userSession.appDate],
      regNo: [null, [CustomValidation.startWithSpecialCharacter, CustomValidation.isnumericAndBiggerThanZero]],
      taxFileNo: [null, [CustomValidation.startWithSpecialCharacter, CustomValidation.isnumericAndBiggerThanZero]],
      companyCategory: [null, [Validators.required]],

      email: [null, [CustomValidation.isEmail]],
    });
  }
  changeDetailedAddress() {
    const stateValue = this.organizationForm.get('address').get('stateCode').value ?? '';
    const cityValue = this.organizationForm.get('address').get('cityCode').value ?? '';
    const villageValue =
      this.organizationForm.get('address').get('villageCode').value ?? '';
    const street = this.organizationForm.get('address').get('street').value ?? '';
    const buildingNo = this.organizationForm.get('address').get('buildingNo').value ?? '';
    const floorNo = this.organizationForm.get('address').get('floorNo').value ?? '';
    const flatno = this.organizationForm.get('address').get('flatno').value ?? '';
    const addMark = this.organizationForm.get('address').get('addMark').value ?? '';
    const stateCode =
      this.stateCodeList?.find((res) => res.stateId == stateValue)?.nameAr ?? '';
    const cityCode =
      this.cityCodeList?.find((res) => res.cityId == cityValue)?.nameAr ?? '';
    const villageCode =
      this.villagecodeList?.find((res) => res.villageId == villageValue)?.nameAr ?? '';
    const addtext = `${buildingNo}  ${street} - ${villageCode} - ${cityCode} - ${stateCode}`;
    this.organizationForm
      .get('address')
      .get('addTxt')
      .patchValue(addtext, { emitEvent: false });
  }
  partnerArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        idno: [data.idno],
        name: [data.name],
        nationCode: [data.nationCode],
        orgId: [data.orgId],
        partnerRatio: [data.partnerRatio],
        partnerAmt: [data.partnerAmt],
        role: [data.role],
        bod: [data.bod],
      });
    } else {
      return this.getFormBuilder.group({
        idno: [null, [CustomValidation.isValidNationalId]],
        name: [null, [CustomValidation.isArabicOnly]],
        nationCode: [null],
        orgId: [null],
        partnerRatio: [null],
        partnerAmt: [null],
        role: [null],
        bod: [null],
      });
    }
  }

  getPartnerArray() {
    return this.organizationForm.get('cifCustOrgPartners') as UntypedFormArray;
  }

  addPartnerArrayItem() {
    this.getPartnerArray().push(this.partnerArrayItem());
  }

  removePartnerArrayItem(idx: number) {
    this.getPartnerArray().removeAt(idx);
  }

  clearPartnetArrayItem() {
    this.getPartnerArray().removeAt(0);
    this.getPartnerArray().push(this.partnerArrayItem());
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
  }

  backToMain() {
    this.getRouter().navigate(['funding-requests/organization']);
  }

  onPracticeDateChange(e: any) {
    let newDate: any;
    let appDate: any;
    let twelveMonthsAgo: any;

    if (typeof e == 'object') {
      newDate = moment(e).toDate();
    }

    appDate = this.convertDate(this.userSession.appDate);

    twelveMonthsAgo = new Date(appDate);
    twelveMonthsAgo.setMonth(appDate.getMonth() - 12);

    if (newDate > appDate) {
      this.organizationForm
        .get('practiceStartDate')
        .setErrors({ greaterThanAppDate: true });
    } else if (newDate > twelveMonthsAgo) {
      this.organizationForm
        .get('practiceStartDate')
        .setErrors({ lessThanTwelveMonths: true });
    } else {
      this.organizationForm.get('practiceStartDate').setErrors(null);
    }
  }
  onPracticeDateOnStart() {
    let newDate: any;
    let appDate: any;
    let twelveMonthsAgo: any;

    newDate = this.convertDate(this.organizationForm.get('practiceStartDate').value);

    appDate = this.convertDate(this.userSession.appDate);

    twelveMonthsAgo = new Date(appDate);
    twelveMonthsAgo.setMonth(appDate.getMonth() - 12);
    if (newDate > appDate) {
      this.organizationForm
        .get('practiceStartDate')
        .setErrors({ greaterThanAppDate: true });
      this.organizationForm.get('practiceStartDate').markAsTouched();
    } else if (newDate > twelveMonthsAgo) {
      this.organizationForm
        .get('practiceStartDate')
        .setErrors({ lessThanTwelveMonths: true });
      this.organizationForm.get('practiceStartDate').markAsTouched();
    } else {
      this.organizationForm.get('practiceStartDate').setErrors(null);
    }
  }
  convertDate(d: any) {
    console.log(d, 'd');
    if (d instanceof Date) {
      return d;
    }
    if (d !== null) {
      d = d.split('/');
      let newDate = new Date(d[2] + '/' + d[1] + '/' + d[0]);
      return newDate;
    } else {
      return new Date();
    }
  }
  onActiveIndexChange(e: any) {
    this.activeIndex = e;
  }
  tabValidation() {
    if (
      this.organizationForm.controls['orgName'].invalid ||
      this.organizationForm.controls['orgId'].invalid ||
      this.organizationForm.controls['orgType'].invalid ||
      this.organizationForm.controls['orgDescr'].invalid ||
      this.organizationForm.controls['econCode1'].invalid ||
      this.organizationForm.controls['econCode2'].invalid ||
      this.organizationForm.controls['econCode3'].invalid
    ) {
      this.activeIndex = 0;
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (
      this.organizationForm.controls['taxFileNo'].invalid ||
      this.organizationForm.controls['regNo'].invalid ||
      this.organizationForm.controls['regIssueDate'].invalid ||
      this.organizationForm.controls['regExpDate'].invalid ||
      this.organizationForm.controls['practiceStartDate'].invalid ||
      this.organizationForm.controls['orgCapital'].invalid ||
      this.organizationForm.controls['countEmployees'].invalid
    ) {
      this.activeIndex = 1;
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (
      this.organizationForm.controls['custIdno'].invalid ||
      this.organizationForm.controls['orgOwenrName'].invalid ||
      this.organizationForm.controls['contactName'].invalid ||
      this.organizationForm.controls['contactPhone'].invalid ||
      this.organizationForm.controls['contactEmail'].invalid ||
      this.organizationForm.controls['phone1'].invalid ||
      this.organizationForm.controls['phone2'].invalid ||
      this.organizationForm.controls['email'].invalid
    ) {
      this.activeIndex = 2;
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (
      this.organizationForm.get('placeNoOfYears').invalid ||
      this.organizationForm.controls['placeType'].invalid ||
      this.organizationForm.controls['placeOwnership'].invalid
    ) {
      this.activeIndex = 3;
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.organizationForm.get('address').invalid) {
      this.activeIndex = 4;
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.organizationForm.get('cifCustOrgPartners').invalid) {
      this.activeIndex = 5;
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    }
  }

  save() {
    this.onPracticeDateOnStart();
    if (this.organizationForm.invalid) {
      this.organizationForm.markAllAsTouched();
      this.tabValidation();
    } else {
      const orgData = this.organizationForm.getRawValue();
      delete orgData.orgOwenrName;
      for (const key in orgData) {
        if (orgData[key] instanceof Date) {
          orgData[key] = moment(orgData[key]).format('DD/MM/YYYY');
        }
      }
      orgData.cifCustOrgPartners.forEach((ele) => {
        for (const key in ele) {
          if (ele[key] instanceof Date) {
            ele[key] = moment(ele[key]).format('DD/MM/YYYY');
          }
        }
      });
      this.financialPoliciesService
        .addOrg(orgData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            if (this.isModal) {
              this.dialogRef.close({ cancel: false, confirm: true });
            } else {
              this.backToMain();
            }
          }
        });
    }
  }

  update() {
    this.onPracticeDateOnStart();
    if (this.organizationForm.invalid) {
      this.organizationForm.markAllAsTouched();
      this.tabValidation();
    } else {
      const orgData = this.organizationForm.getRawValue();
      delete orgData.orgOwenrName;
      for (const key in orgData) {
        if (orgData[key] instanceof Date) {
          orgData[key] = moment(orgData[key]).format('DD/MM/YYYY');
        }
      }
      orgData.cifCustOrgPartners.forEach((ele) => {
        for (const key in ele) {
          if (ele[key] instanceof Date) {
            ele[key] = moment(ele[key]).format('DD/MM/YYYY');
          }
        }
      });
      this.financialPoliciesService
        .updateOrg(orgData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
            if (this.isModal) {
              this.dialogRef.close({ cancel: false, confirm: true });
            } else {
              this.backToMain();
            }
          }
        });
    }
  }
  ngOnDestroy() {
    this.rejectionReasonsService.setOrgForm(null);
  }
}
