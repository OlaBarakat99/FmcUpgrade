import { Component, Injector, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { FormArray, FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { LookupService } from '@microSharedLib/services/lookups.service';
import { RejectionReasonsService } from '@microSharedLib/services/rejection-reasons.service';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin, lastValueFrom, Observable } from 'rxjs';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-add-edit-customer',
    templateUrl: './add-edit-customer.component.html',
    styleUrls: ['./add-edit-customer.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditCustomerComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  customerForm!: FormGroup;
  userSession!: LoginResponseModel;
  activeIndex: number = 0;
  customerInfromation: any;
  genderList: any;
  customerHealthList: any;
  jobCodeList: any[];
  customerNationCodeList: any;
  customerReligionList: any;
  customerSocialStatusList: any;
  customerQualificationsList: any;
  stateCodeList: any;
  cityCodeList: any;
  villageCodeList: any;
  villageCodeInIdCardList: any;
  cityCodeInIdCardList: any;
  licenseTypeList: any;
  cityCodeCarLicenseList: any;
  clubList: any;
  econCode1List: any;
  econCode2List: any;
  econCode3List: any;
  prodTypesList: any;
  loanTypeList: any;
  grantCodeList: any;
  statusList: any;
  isModal: boolean = false;
  @Input() isBasicData: boolean = false;
  refusedRequestFlag: boolean = false;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private rejectionReasonsService: RejectionReasonsService,
    private fundingRequestService: FundingRequestService,
    private dialogRef: DynamicDialogRef,
    private lookupMangementService: LookupService,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CUSTOMER-ADD-EDIT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createCustomerForm();
    this.getParamsOnStart();
    this.getDialogInfo();
    this.getFormValueChanges();
    this.getScreenPermissionOnStart();
    if (this.rejectionReasonsService.pervState === 'REFUSED') {
      this.refusedRequestFlag = true;
      this.rejectionReasonsService.setCutomerForm(this.customerForm);
    } else {
      this.refusedRequestFlag = false;
    }
  }
  creditDetailsArrayChanges(i?: any) {
    if (this.customerForm.get('credits').get('creditAmt').value) {
      let total: any = 0;
      let Array = this.customerForm.get('credits').get('details').getRawValue();
      total = Array.map((item: any) => item.creditAmt).reduce(
        (prev, curr) => prev + curr,
        0
      );
      if (total > this.customerForm.get('credits').get('creditAmt').value) {
        let formArray = this.getDetailsCreditsArray();
        formArray.controls.forEach((ctrl: any) => {
          const control = ctrl.controls;
          control.creditAmt.setErrors(
            { creditLimitDetailsGreaterThanRequestedCredit: true },
            { emitEvent: true }
          );
          formArray.updateValueAndValidity();
        });
      } else {
        let formArray = this.getDetailsCreditsArray();
        formArray.controls.forEach((ctrl: any) => {
          const control = ctrl.controls;
          control.creditAmt.setErrors(null);
        });
      }
    }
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
            await lastValueFrom(
              this.fundingRequestService.getOneCustomer(data['id'], true)
            )
          )?.result;
          let customerData = allData;
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.customerForm.disable({ emitEvent: false });
            this.getDataOnStart(customerData);

            this.populateBasicData(customerData);
            customerData.carLicense?.get('carLicense').controls.forEach((ele: any) => {
              ele.disable({ emitEvent: true });
            });
            customerData.grants?.get('grants').controls.forEach((ele: any) => {
              ele.disable({ emitEvent: true });
            });
            customerData.clubCard?.get('clubCard').controls.forEach((ele: any) => {
              ele.disable({ emitEvent: true });
            });
            customerData.details?.get('details').controls.forEach((ele: any) => {
              ele.disable({ emitEvent: true });
            });
          } else {
            this.isEditMode = 'UPDATE';
            this.getDataOnStart(customerData);

            this.populateBasicData(customerData);
          }

          // if (this.isBasicData == false) {
          //   let allData = (
          //     await lastValueFrom(this.fundingRequestService.getOneCustomer(data['id']))
          //   )?.result;
          //   let customerData = allData;
          //   if (data['mode']) {
          //     this.isEditMode = 'VIEW';
          //     this.customerForm.disable({ emitEvent: true });
          //     this.populateBasicData(customerData);
          //     this.getDataOnStart(customerData);
          //     customerData.carLicense.get('carLicense').controls.forEach((ele: any) => {
          //       ele.disable({ emitEvent: true });
          //     });
          //     customerData.grants.get('grants').controls.forEach((ele: any) => {
          //       ele.disable({ emitEvent: true });
          //     });
          //     customerData.clubCard.get('clubCard').controls.forEach((ele: any) => {
          //       ele.disable({ emitEvent: true });
          //     });
          //     customerData.details.get('details').controls.forEach((ele: any) => {
          //       ele.disable({ emitEvent: true });
          //     });
          //   } else {
          //     this.isEditMode = 'UPDATE';
          //     this.populateBasicData(customerData);
          //     this.getDataOnStart(customerData);
          //   }
          // }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  async getDialogInfo() {
    if (this.dialogConfig.data && this.dialogConfig.data.isModal) {
      this.isModal = true;
      if (this.dialogConfig.data.ticketId)
        this.customerForm.get('ticketId').patchValue(this.dialogConfig?.data?.ticketId);
      this.customerForm.get('info.idNumber').disable();
      if (this.dialogConfig.data.isEditMode === 'INSERT') {
        this.isEditMode = 'INSERT';
        this.customerForm.get('info.idNumber').setValue(this.dialogConfig.data.idno);
        this.changeCustomerIdNumber(this.dialogConfig.data.idno);
      } else if (this.dialogConfig.data.isEditMode === 'UPDATE') {
        this.customerForm.get('info.idNumber').setValue(this.dialogConfig.data.idno);
        let data = await this.getOneCustomer(this.dialogConfig.data.idno);
        this.getDataOnStart(data);
        // this.populateBasicData(data);
        // this.changeCustomerIdNumber(this.dialogConfig.data.idno);
        this.isEditMode = 'UPDATE';
      } else if (this.dialogConfig.data.isEditMode === 'VIEW') {
        let data = (
          await lastValueFrom(
            this.fundingRequestService.getOneCustomer(this.dialogConfig.data.idno, true)
          )
        )?.result;

        this.getDataOnStart(data);

        this.populateBasicData(data);
        this.changeCustomerIdNumber(this.dialogConfig.data.idno);
        this.isEditMode = 'VIEW';
        this.customerForm.disable({ emitEvent: false });
        if (data.length > 0) {
          data.carLicense.get('carLicense').controls.forEach((ele: any) => {
            ele.disable({ emitEvent: true });
          });
          data.grants.get('grants').controls.forEach((ele: any) => {
            ele.disable({ emitEvent: true });
          });
          data.clubCard.get('clubCard').controls.forEach((ele: any) => {
            ele.disable({ emitEvent: true });
          });
          data.details.get('details').controls.forEach((ele: any) => {
            ele.disable({ emitEvent: true });
          });
        }
      } else {
        this.customerForm.get('info.idNumber').setValue(this.dialogConfig.data.idno);
        let data = await this.getOneCustomer(this.dialogConfig.data.idno);
        this.populateBasicData(data);
        this.isEditMode = 'VIEW';
      }
    }
  }

  getFormValueChanges() {
    this.customerForm
      .get('address')
      .get('stateCode')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeStateCode(data);
      });
    this.customerForm
      .get('address')
      .get('cityCode')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeCityCode(data);
      });

    this.customerForm
      .get('addressInIdCard')
      .get('stateCode')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeStateCodeInIdCard(data);
      });
    this.customerForm
      .get('addressInIdCard')
      .get('cityCode')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeCityCodeInIdCard(data);
      });

    // this.getCarLicenseArray()
    //   .at(0)
    //   .valueChanges.subscribe((data) => {
    //     if (data) this.changeStateCodeCarLicense(data.stateCode, 0);
    //   });
    this.customerForm
      .get('address')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeDetailedAddress();
      });
    this.customerForm
      .get('addressInIdCard')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data) this.changeDetailedAddressInIdCard();
      });

    if (!this.isBasicData) {
      this.customerForm
        .get('workInfo')
        .get('econCode1')
        .valueChanges.pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data) {
            this.customerForm.get('workInfo').get('econCode2').reset();
            this.customerForm.get('workInfo').get('econCode3').reset();
            this.changeEconCode1(data);
          }
        });
      this.customerForm
        .get('workInfo')
        .get('econCode2')
        .valueChanges.pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data) {
            this.customerForm.get('workInfo').get('econCode3').reset();
            this.changeEconCode2(data);
          }
        });
    }
    this.customerForm
      .get('info')
      .get('stName')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        let ndName = this.customerForm.get('info').get('ndName').value;
        let rdName = this.customerForm.get('info').get('rdName').value;
        let thName = this.customerForm.get('info').get('thName').value;

        if (data && thName && ndName && rdName) {
          this.customerForm
            .get('info')
            .get('fullname')
            .patchValue(`${data} ${ndName} ${rdName} ${thName}`);
        }
      });

    this.customerForm
      .get('info')
      .get('ndName')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        let stName = this.customerForm.get('info').get('stName').value;
        let rdName = this.customerForm.get('info').get('rdName').value;
        let thName = this.customerForm.get('info').get('thName').value;

        if (data && thName && stName && rdName) {
          this.customerForm.get('info').patchValue({
            fullname: stName + ' ' + data + ' ' + rdName + ' ' + thName,
          });
        }
      });

    this.customerForm
      .get('info')
      .get('rdName')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        let stName = this.customerForm.get('info').get('stName').value;
        let ndName = this.customerForm.get('info').get('ndName').value;
        let thName = this.customerForm.get('info').get('thName').value;

        if (data && thName && stName && ndName) {
          this.customerForm.get('info').patchValue({
            fullname: stName + ' ' + ndName + ' ' + data + ' ' + thName,
          });
        }
      });

    this.customerForm
      .get('info')
      .get('thName')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        let stName = this.customerForm.get('info').get('stName').value;
        let ndName = this.customerForm.get('info').get('ndName').value;
        let rdName = this.customerForm.get('info').get('rdName').value;

        if (data && stName && ndName && rdName) {
          this.customerForm.get('info').patchValue({
            fullname: stName + ' ' + ndName + ' ' + rdName + ' ' + data,
          });
        }
      });
    this.customerForm
      .get('info')
      .get('idNumber')
      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data: string) => {
        if (data.length == 14) {
          this.changeCustomerIdNumber(data);
        }
      });
  }
  keyPressNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  onProductTypeChange(e: any, idx: number) {
    this.getDetailsCreditsArray().at(idx).get('loanType')?.enable();
    this.getDetailsCreditsArray()
      .at(idx)
      .get('loanType')
      ?.addValidators([Validators.required]);
    this.getDetailsCreditsArray().at(idx).updateValueAndValidity();
    this.getAllLoanType(e.value, idx);
  }

  async getAllLoanType(prodId: any, idx: number) {
    try {
      let res = (await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(prodId)))
        .result;
      this.getDetailsCreditsArray()
        .at(idx)
        .get('list')
        .setValue(res ?? []);
    } catch (error) {
      this.getDetailsCreditsArray().at(idx).get('list').setValue([]);
    }
  }
  changeDetailedAddress() {
    const stateValue = this.customerForm.get('address').get('stateCode').value ?? '';
    const cityValue = this.customerForm.get('address').get('cityCode').value ?? '';
    const villageValue = this.customerForm.get('address').get('villageCode').value ?? '';
    const street = this.customerForm.get('address').get('street').value ?? '';
    const buildingNo = this.customerForm.get('address').get('buildingNo').value ?? '';
    const floorNo = this.customerForm.get('address').get('floorNo').value ?? '';
    const flatno = this.customerForm.get('address').get('flatno').value ?? '';
    const addMark = this.customerForm.get('address').get('addMark').value ?? '';
    const stateCode =
      this.stateCodeList?.find((res) => res.stateId == stateValue)?.nameAr ?? '';
    const cityCode =
      this.cityCodeList?.find((res) => res.cityId == cityValue)?.nameAr ?? '';
    const villageCode =
      this.villageCodeList?.find((res) => res.villageId == villageValue)?.nameAr ?? '';

    const addtext = `${buildingNo}  ${street} - ${villageCode} - ${cityCode} - ${stateCode}`;
    this.customerForm
      .get('address')
      .get('addTxt')
      .patchValue(addtext, { emitEvent: false });
  }
  changeDetailedAddressInIdCard() {
    const stateValue =
      this.customerForm.get('addressInIdCard').get('stateCode').value ?? '';
    const cityValue =
      this.customerForm.get('addressInIdCard').get('cityCode').value ?? '';
    const villageValue =
      this.customerForm.get('addressInIdCard').get('villageCode').value ?? '';
    const street = this.customerForm.get('addressInIdCard').get('street').value ?? '';
    const buildingNo =
      this.customerForm.get('addressInIdCard').get('buildingNo').value ?? '';
    const floorNo = this.customerForm.get('addressInIdCard').get('floorNo').value ?? '';
    const flatno = this.customerForm.get('addressInIdCard').get('flatno').value ?? '';
    const addMark = this.customerForm.get('addressInIdCard').get('addMark').value ?? '';
    const stateCode =
      this.stateCodeList?.find((res) => res.stateId == stateValue)?.nameAr ?? '';
    const cityCode =
      this.cityCodeInIdCardList?.find((res) => res.cityId == cityValue)?.nameAr ?? '';
    const villageCode =
      this.villageCodeInIdCardList?.find((res) => res.villageId == villageValue)
        ?.nameAr ?? '';

    const addtext = `${buildingNo}  ${street} - ${villageCode} - ${cityCode} - ${stateCode}`;
    this.customerForm
      .get('addressInIdCard')
      .get('addTxt')
      .patchValue(addtext, { emitEvent: false });
  }
  changeIdIssueDate(e: any) {
    const [month, day, year]: any = this.userSession.appDate.split('/');
    if (year - e.year >= 7) {
      this.getAlertToaster().showToastWarn(
        '',
        'لا يمكن اختيار تاريخ اصدار هوية اكبر من تاريخ اليومين ب 7 سنوات'
      );
      this.customerForm
        .get('info')
        .get('idIssueDate')
        .setErrors({ required: true }, { emitEvent: true });
    }
    let newDate: any;
    let appDate: any;
    if (typeof e == 'object') {
      newDate = moment(e).toDate();
    }
    appDate = this.convertDate(this.userSession.appDate);

    if (appDate < newDate) {
      this.customerForm
        .get('info')
        .get('idIssueDate')
        .setErrors({ greaterThanAppDate: true }, { emitEvent: true });
    }
  }

  getDataOnStart(customerData: any) {
    let countryCode = this.userSession.countryId;
    forkJoin([
      this.lookupMangementService.getSessionLookup(
        `getAllCity_${countryCode}_${customerData.address?.stateCode}`,
        this.lookupService.getAllCity(
          customerData.address?.regionId,
          countryCode,
          customerData.address?.stateCode
        )
      ),
      this.lookupMangementService.getSessionLookup(
        `getAllVillage_${countryCode}_${customerData.address?.stateCode}_${customerData.address?.cityCode}`,
        this.lookupService.getAllVillage(
          customerData.address?.regionId,
          countryCode,
          customerData.address?.stateCode,
          customerData.address?.cityCode
        )
      ),
      this.lookupMangementService.getSessionLookup(
        `getAllCity_${countryCode}_${customerData.addressInIdCard?.stateCode}`,
        this.lookupService.getAllCity(
          customerData.addressInIdCard?.regionId,
          countryCode,
          customerData.addressInIdCard?.stateCode
        )
      ),
      this.lookupMangementService.getSessionLookup(
        `getAllVillage_${countryCode}_${customerData.addressInIdCard?.stateCode}_${customerData.addressInIdCard?.cityCode}`,
        this.lookupService.getAllVillage(
          customerData.addressInIdCard?.regionId,
          countryCode,
          customerData.addressInIdCard?.stateCode,
          customerData.addressInIdCard?.cityCode
        )
      ),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.cityCodeList = data[0];
        this.villageCodeList = data[1];
        this.cityCodeInIdCardList = data[2];
        this.villageCodeInIdCardList = data[3];

        this.populateBasicData(customerData);
      });
  }
  limitLength(event: any): void {
    const originalEvent = event.originalEvent; // Native input event
    const inputElement = originalEvent.target; // Access the underlying input element
    let value = inputElement.value;

    // Trim to 14 characters if necessary
    if (value.length > 14) {
      value = value.slice(0, 14);
      inputElement.value = value; // Update input's visible value
      this.customerForm.get('info.idNumber')?.setValue(value); // Sync with Angular form control
    }
  }
  getAllLookups() {
    //set gedner list
    this.genderList = [
      {
        codeId: 'M',
        nameAr: 'ذكر',
        nameEn: 'Male',
      },
      {
        codeId: 'F',
        nameAr: 'أنثى',
        nameEn: 'Female',
      },
    ];
    this.lookupMangementService
      .getLookup('getAllState', this.lookupService.getAllState(1, 1))
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateCodeList = data;
      });
    //set gedner list
    //customer lookups
    const customerLookups = this.lookupMangementService
      .getLookup('getCustomerLookups', this.fundingRequestService.getCustomerLookups())
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        this.customerHealthList = data.CIF_HEALTH_STATUS;
        this.customerNationCodeList = data.CIF_NATION_CODE;
        this.customerSocialStatusList = data.CIF_SOCIAL_STATUS;
        this.customerReligionList = data.CIF_RELIGION;
        this.customerQualificationsList = data.CIF_QUALIFICATION_ID;
        this.licenseTypeList = data.CIF_LICENSE_TYPE;
      });
    //customer lookups
    //stateList

    //stateList
    //clubList
    if (this.isBasicData == false) {
      this.lookupService.getOneBasicData('CLUB_ID').subscribe((data) => {
        this.clubList = data.result.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
    }
    //clubList
    //econCode1

    //econCode1
    //products list
    if (this.isBasicData == false) {
      this.lookupService
        .getAllPoductTypes()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.prodTypesList = data.result;
        });
    }
    //products list
    //grants code
    if (this.isBasicData == false) {
      this.lookupService
        .getGrantors()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.grantCodeList = data.result.map((x) => {
            return {
              ...x,
              codeId: parseInt(x.codeId),
            };
          });
        });
    }
    if (this.isBasicData == false) {
      this.econCode1List = this.lookupMangementService.getLookup(
        'getAllEconomySector',
        this.lookupService.getAllEconomySector()
      );
      this.lookupService
        .getAllEconomySector()
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.econCode1List = data.result.map((x) => {
            return {
              ...x,
              codeId: parseInt(x.codeId),
            };
          });
        });
    }
    //status list
    this.statusList = this.lookupMangementService.getLookup(
      'getAllCustomerStatus',
      this.lookupService.getAllCustomerStatus()
    );
    //jobCode List
    this.lookupMangementService
      .getLookup('getAllJobCodes', this.lookupService.getAllJobCodes())
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.jobCodeList = data.map((x) => {
          return {
            ...x,
            codeId: parseInt(x.codeId),
          };
        });
      });
  }

  changeEconCode1(event) {
    if (typeof event == 'number') {
      this.lookupService
        .getAllEconomySectorLevel2WithParam(event)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.econCode2List = data.result;
        });
    }
  }

  changeEconCode2(event) {
    if (typeof event == 'number') {
      let econCode1 = this.customerForm.get('workInfo').get('econCode1').value;
      this.lookupService
        .getAllEconomySectorLevel3WithParam(econCode1, event)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.econCode3List = data.result;
        });
    }
  }

  getCustomerDataByIdno(idNo: any) {
    this.fundingRequestService
      .getCustomerDataByIdno(idNo)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        let datePart = data.result.P_BOD.split(' ')[0];
        this.customerForm.get('info').get('birthdate').setValue(datePart);
        this.customerForm.get('indv').get('gender').setValue(data.result.P_GENDER);
      });
  }

  changeStateCode(e) {
    this.customerForm.get('address').get('cityCode').reset();
    this.customerForm.get('address').get('villageCode').reset();
    if (this.stateCodeList) {
      let stateObj = this.stateCodeList.find((x) => x.stateId == e);
      this.lookupService
        .getAllCity(stateObj.regionId, 1, e)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.cityCodeList = data.result;
        });
    }
  }

  changeCityCode(e) {
    this.customerForm.get('address').get('villageCode').reset();
    if (this.cityCodeList) {
      let cityObj = this.cityCodeList.find((x) => x.cityId == e);
      this.lookupService
        .getAllVillage(cityObj.regionId, 1, cityObj.stateId, e)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.villageCodeList = data.result;
        });
    }
  }

  changeStateCodeInIdCard(e) {
    if (this.stateCodeList) {
      this.customerForm.get('addressInIdCard').get('cityCode').reset();
      this.customerForm.get('addressInIdCard').get('villageCode').reset();
      let stateObj = this.stateCodeList.find((x) => x.stateId == e);
      this.lookupService
        .getAllCity(stateObj.regionId, 1, e)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.cityCodeInIdCardList = data.result;
        });
    }
  }

  changeCityCodeInIdCard(e) {
    this.customerForm.get('addressInIdCard').get('villageCode').reset();
    if (this.cityCodeInIdCardList) {
      let cityObj = this.cityCodeInIdCardList.find((x) => x.cityId == e);
      this.lookupService
        .getAllVillage(cityObj.regionId, 1, cityObj.stateId, e)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.villageCodeInIdCardList = data.result;
        });
    }
  }

  async changeStateCodeCarLicense(e: any, idx: number) {
    let docId = e.value ? e.value : e;

    if (this.stateCodeList) {
      let stateObj = this.stateCodeList?.find((x) => x.stateId == e);
      if (docId) {
        let res = (
          await lastValueFrom(this.lookupService.getAllCity(stateObj.regionId, 1, e))
        ).result;
        this.cityCodeCarLicenseList = res ?? [];
        this.getCarLicenseArray()
          .at(idx)
          .get('options')
          .setValue(res ?? []);
      }
    }
  }

  changeGrantcode(value, index?) {
    let grantCode = this.customerForm.get('grants').getRawValue().at(index).grantCode;
    if (grantCode) {
      let element = this.grantCodeList.find((x) => {
        return x.codeId == grantCode;
      });
      this.getGrantsArray().at(index).patchValue({ acceptRete: element.refNo1 });
    }
  }

  changeGrantAmt(value, index?) {
    this.customerForm
      .get('grants')
      .getRawValue()
      .forEach((x) => {
        if (x.acceptRete == value) {
          let finialValue = (x.acceptRete * x.grantAmt) / 100;
          this.getGrantsArray()
            .at(index)
            .patchValue({ availableAmountToGive: finialValue });
        }
      });
  }

  async changeCustomerIdNumber(event: any) {
    if (event) {
      if (typeof event == 'object') {
        this.getCustomerDataByIdno(event.target.value);
      }
      if (typeof event == 'number') {
        this.getCustomerDataByIdno(event);
      }
      if (typeof event == 'string') {
        this.getCustomerDataByIdno(event);
      }
    }
  }

  populateBasicData(customerData: any) {
    if (customerData) {
      this.customerForm.patchValue(customerData, { emitEvent: false });

      if (!this.isBasicData) {
        this.getCarLicenseArray().clear();
        if (customerData.carLicense?.length == 0 || !customerData.carLicense) {
          this.addCarLicenseArrayItem();
        } else {
          customerData.carLicense?.forEach((data: any, index) => {
            this.changeStateCodeCarLicense(data.stateCode, index);
            this.getCarLicenseArray().push(
              this.getFormBuilder.group({
                cityCode: [data.cityCode],
                custno: [data.custno],
                licenseEndDate: [data.licenseEndDate],
                licenseNo: [data.licenseNo],
                licenseStartDate: [data.licenseStartDate],
                licenseType: [data.licenseType],
                stateCode: [data.stateCode],
                options: [],
              })
            );
          });
        }

        this.getClubsArray().clear();
        if (customerData.clubCard?.length == 0 || !customerData.clubCard) {
          this.addClubsArrayItem();
        }
        customerData.clubCard?.forEach((data: any) => {
          this.getClubsArray().push(
            this.getFormBuilder.group({
              custno: [data.custno],
              clubId: [data.clubId],
              creditNo: [data.creditNo],
              endDate: [data.endDate],
            })
          );
        });
        this.getDetailsCreditsArray().clear();
        if (
          customerData.credits?.details?.length == 0 ||
          !customerData?.credits?.details
        ) {
          this.addDetailsCreditArrayItem();
        }
        customerData.credits?.details?.forEach((data: any, index: any) => {
          this.getDetailsCreditsArray().push(
            this.getFormBuilder.group({
              creditAmt: [data.creditAmt],
              endDate: [data.endDate],
              loanType: [data.loanType],
              openDate: [data.openDate],
              prodType: [data.prodType],
              usedAmt: [{ value: data.usedAmt, disabled: true }],
              list: [],
            })
          );
          this.getAllLoanType(data.prodType, index);
        });
        this.getGrantsArray().clear();
        if (customerData.grants?.length == 0 || !customerData.grants) {
          this.addGrantsArrayItem();
        }
        customerData.grants?.forEach((data: any) => {
          this.getGrantsArray().push(
            this.getFormBuilder.group({
              custno: [data.custno],
              grantCode: [data.grantCode],
              openDate: [data.openDate],
              endDate: [data.endDate],
              grantAmt: [data.grantAmt],
              acceptRete: [{ value: data.acceptRete, disabled: true }],
              availableAmountToGive: [
                { value: data.acceptRete * data.grantAmt, disabled: true },
              ],
            })
          );
        });
      }
    }
    this.customerForm
      .get('address')
      .get('countryCode')
      .setValue(this.userSession.countryId);
    this.customerForm
      .get('addressInIdCard')
      .get('countryCode')
      .setValue(this.userSession.countryId);
  }

  createCustomerForm() {
    this.customerForm = this.getFormBuilder.group({
      ticketId: [-99],
      custno: [null],
      info: this.getFormBuilder.group({
        custno: [{ value: null, disabled: true }],
        brcode: [this.userSession.brCode, [Validators.required]],
        lang: [this.userSession.langCode, [Validators.required]],
        opendate: [
          { value: this.userSession?.appDate, disabled: true },
          ,
          [Validators.required],
        ],
        lastUpdate: [null],
        stName: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
            CustomValidation.minLengthRegexValidator,
          ],
        ],
        status: [{ value: 1, disabled: true }],
        ndName: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
            CustomValidation.minLengthRegexValidator,
          ],
        ],
        birthdate: [{ value: null, disabled: true }, [Validators.required]],
        rdName: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
            CustomValidation.minLengthRegexValidator,
          ],
        ],
        thName: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
            CustomValidation.minLengthRegexValidator,
          ],
        ],
        rstName: [null],
        fullname: [{ value: null, disabled: true }, [Validators.required]],
        nickname: [null, []],
        idNumber: [null, [Validators.required, CustomValidation.isValidNationalId]],
        idIssueDate: [this.userSession?.appDate, [Validators.required]],
        idExpDate: [null],
        custType: [1, [Validators.required]],
        custStatus: [1, [Validators.required]],
        email: [null, [CustomValidation.isEmail]],
        phoneNo1: [null, [Validators.required, CustomValidation.startWith01Validator]],
        phoneNo2: [null, [CustomValidation.startWith01Validator]],
      }),
      indv: this.getFormBuilder.group({
        religion: [null, [Validators.required]],
        nationCode: [1, [Validators.required]],
        titlecode: [null],
        gender: [{ value: null, disabled: true }, [Validators.required]],
        socialStatus: [null, [Validators.required]],
        noOfChildren: [null, [Validators.required, Validators.maxLength(2)]],
        qualificationId: [null, [Validators.required]],
        healthStatus: [1, [Validators.required]],
        jobCode: [null, [Validators.required]],
      }),
      address: this.getFormBuilder.group({
        countryCode: [this.userSession?.countryId],
        stateCode: [null, [Validators.required]],
        cityCode: [null, [Validators.required]],
        villageCode: [null, [Validators.required]],
        street: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
          ],
        ],
        buildingNo: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
          ],
        ],
        floorNo: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
            CustomValidation.isnumeric
          ],
        ],
        flatno: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
            CustomValidation.isnumeric
          ],
        ],
        addMark: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
          ],
        ],
        postCode: [
          null,
          [
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
          ],
        ],
        addTxt: [{ value: null, disabled: true }, [Validators.required]],
      }),
      addressInIdCard: this.getFormBuilder.group({
        countryCode: [this.userSession?.countryId],
        stateCode: [null, [Validators.required]],
        cityCode: [null, [Validators.required]],
        villageCode: [null, [Validators.required]],
        street: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
          ],
        ],
        buildingNo: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
          ],
        ],
        floorNo: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
            CustomValidation.isnumeric
          ],
        ],
        flatno: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
            CustomValidation.isnumeric
          ],
        ],
        addMark: [
          null,
          [
            Validators.required,
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
          ],
        ],
        postCode: [
          null,
          [
            CustomValidation.isnumericAndBiggerThanZero,
            CustomValidation.startWithSpace,
            CustomValidation.startWithSpecialCharacter,
          ],
        ],
        addTxt: [{ value: null, disabled: true }, [Validators.required]],
      }),
    });
  }
  createCustomerFullForm() {
    this.customerForm = this.getFormBuilder.group({
      custno: [null],
      info: this.getFormBuilder.group({
        custno: [{ value: null, disabled: true }],
        brcode: [this.userSession.brCode, [Validators.required]],
        lang: [this.userSession.langCode, [Validators.required]],
        opendate: [
          { value: this.userSession?.appDate, disabled: true },
          ,
          [Validators.required],
        ],
        lastUpdate: [null],
        nationCode: [1, [Validators.required]],
        titlecode: [null],
        stName: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
            CustomValidation.minLengthRegexValidator,
          ],
        ],
        gender: [{ value: null, disabled: true }, [Validators.required]],
        status: [{ value: 1, disabled: true }],
        ndName: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
            CustomValidation.minLengthRegexValidator,
          ],
        ],
        birthdate: [{ value: null, disabled: true }, [Validators.required]],
        rdName: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
            CustomValidation.minLengthRegexValidator,
          ],
        ],
        socialStatus: [null, [Validators.required]],
        thName: [
          null,
          [
            Validators.required,
            CustomValidation.isArabicOnly,
            CustomValidation.startWithSpace,
            CustomValidation.minLengthRegexValidator,
          ],
        ],
        noOfChildren: [null, [Validators.required, Validators.maxLength(2)]],
        rstName: [null],
        religion: [null, [Validators.required]],
        fullname: [{ value: null, disabled: true }, [Validators.required]],
        qualificationId: [null, [Validators.required]],
        nickname: [null, []],
        idNumber: [null, [Validators.required]],
        jobCode: [null, [Validators.required]],
        healthStatus: [1, [Validators.required]],
        idIssueDate: [null, [Validators.required]],
        idExpDate: [null],
        email: [null, [CustomValidation.isEmail]],
        phoneNo1: [null, [Validators.required, CustomValidation.startWith01Validator]],
        phoneNo2: [null, [CustomValidation.startWith01Validator]],
      }),
      address: this.getFormBuilder.group({
        countryCode: [this.userSession?.countryId],
        stateCode: [null, [Validators.required]],
        cityCode: [null, [Validators.required]],
        villageCode: [null, [Validators.required]],
        street: [null, [Validators.required]],
        buildingNo: [null, [Validators.required]],
        floorNo: [null, [Validators.required]],
        flatno: [null, [Validators.required]],
        addMark: [null, [Validators.required]],
        postCode: [null, []],
        addTxt: [{ value: null, disabled: true }, [Validators.required]],
      }),
      addressInIdCard: this.getFormBuilder.group({
        countryCode: [this.userSession?.countryId],
        stateCode: [null, [Validators.required]],
        cityCode: [null, [Validators.required]],
        villageCode: [null, [Validators.required]],
        street: [null, [Validators.required]],
        buildingNo: [null, [Validators.required]],
        floorNo: [null, [Validators.required]],
        flatno: [null, [Validators.required]],
        addMark: [null, [Validators.required]],
        postCode: [null, []],
        addTxt: [{ value: null, disabled: true }, [Validators.required]],
      }),
      carLicense: this.getFormBuilder.array([
        this.getFormBuilder.group({
          cityCode: [null],
          licenseEndDate: [null],
          licenseNo: [null],
          licenseStartDate: [null],
          licenseType: [null],
          stateCode: [null],
          options: [],
        }),
      ]),
      clubCard: this.getFormBuilder.array([
        this.getFormBuilder.group({
          custno: [null],
          clubId: [null],
          creditNo: [null],
          endDate: [null],
        }),
      ]),
      workInfo: this.getFormBuilder.group({
        businessTypeRisk: [null],
        stafcode: [null],
        compName: [null],
        econCode1: [null],
        econCode2: [null],
        econCode3: [null],
        experienceInBusinessYy: [null],
        monthSalary: [null],
        monthlyPayment: [null],
        otherMonthlyRevenues: [null],
        workPlace: [null],
      }),
      credits: this.getFormBuilder.group({
        creditAmt: [null],
        custno: [null],
        details: this.getFormBuilder.array([
          this.getFormBuilder.group({
            creditAmt: [null],
            custno: [null],
            endDate: [null],
            loanType: [null],
            openDate: [this.userSession?.appDate],
            prodType: [null],
            usedAmt: [{ value: null, disabled: true }],
            list: [],
          }),
        ]),
        endDateM: [null],
        openDateM: [this.userSession?.appDate],
        usedAmt: [{ value: null, disabled: true }],
      }),
      grants: this.getFormBuilder.array([
        this.getFormBuilder.group({
          custno: [null],
          grantCode: [null],
          openDate: [this.userSession?.appDate],
          endDate: [null],
          grantAmt: [null],
          acceptRete: [{ value: null, disabled: true }],
          availableAmountToGive: [{ value: null, disabled: true }],
        }),
      ]),
    });
  }
  closeDialog() {
    if (this.isBasicData == true)
      this.getRouter().navigate(['/funding-requests/customer-basic-data']);
    else this.getRouter().navigate(['/funding-requests/customer']);
  }

  copyFromHomeAddress() {
    this.cityCodeInIdCardList = this.cityCodeList;
    this.villageCodeInIdCardList = this.villageCodeList;
    const homeAddress = this.customerForm.get('address').getRawValue();
    this.customerForm
      .get('addressInIdCard')
      .patchValue(homeAddress, { emitEvent: false });
  }

  compareCreditAmountAndUsedAmount(event) {
    let usedAmountValue = this.customerForm.get('credits').get('usedAmt').value;

    if (event.target.value < usedAmountValue) {
      this.toasterService.showToastWarn(
        '',
        'يجب ان يكون قيمة الحد الإئتماني أقل من القيمة السمتخدمة'
      );
    } else {
      this.toasterService.closeToaster();
    }
  }

  carLicenseArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        cityCode: [data.cityCode],
        custno: [data.custno],
        licenseEndDate: [data.licenseEndDate],
        licenseNo: [data.licenseNo],
        licenseStartDate: [data.licenseStartDate],
        licenseType: [data.licenseType],
        stateCode: [data.stateCode],
        options: [],
      });
    } else {
      return this.getFormBuilder.group({
        cityCode: [null],
        licenseEndDate: [null],
        licenseNo: [null],
        licenseStartDate: [null],
        licenseType: [null],
        stateCode: [null],
        options: [],
      });
    }
  }

  getCarLicenseArray() {
    return this.customerForm.get('carLicense') as UntypedFormArray;
  }

  addCarLicenseArrayItem() {
    this.getCarLicenseArray().push(this.carLicenseArrayItem());
  }

  removeCarLicenseArrayItem(idx: number) {
    this.getCarLicenseArray().removeAt(idx);
  }

  clearCarLicenseArrayItem() {
    this.getCarLicenseArray().removeAt(0);
    this.getCarLicenseArray().push(this.carLicenseArrayItem());
  }

  clubsArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        custno: [data.custno],
        clubId: [data.clubId],
        creditNo: [data.creditNo],
        endDate: [data.endDate],
      });
    } else {
      return this.getFormBuilder.group({
        custno: [this.customerForm.get('custno').value],
        clubId: [null],
        creditNo: [null],
        endDate: [null],
      });
    }
  }

  getClubsArray() {
    return this.customerForm.get('clubCard') as UntypedFormArray;
  }

  addClubsArrayItem() {
    this.getClubsArray().push(this.clubsArrayItem());
  }

  removeClubsArrayItem(idx: number) {
    this.getClubsArray().removeAt(idx);
  }

  clearClubsArrayItem() {
    this.getClubsArray().removeAt(0);
    this.getClubsArray().push(this.clubsArrayItem());
  }

  detailsCreditsArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        creditAmt: [data.creditAmt],
        endDate: [data.endDate],
        loanType: [data.loanType],
        openDate: [data.openDate],
        prodType: [data.prodType],
        usedAmt: [{ value: data.usedAmt, disabled: true }],
        list: [],
      });
    } else {
      return this.getFormBuilder.group({
        creditAmt: [null],
        endDate: [null],
        loanType: [null],
        openDate: [this.userSession?.appDate],
        prodType: [null],
        usedAmt: [{ value: null, disabled: true }],
        list: [],
      });
    }
  }

  getDetailsCreditsArray() {
    return this.customerForm.get('credits').get('details') as UntypedFormArray;
  }

  addDetailsCreditArrayItem() {
    this.getDetailsCreditsArray().push(this.detailsCreditsArrayItem());
  }

  removeDetailsCreditArrayItem(idx: number) {
    this.getDetailsCreditsArray().removeAt(idx);
  }

  clearDetailsCreditArrayItem() {
    this.getDetailsCreditsArray().removeAt(0);
    this.getDetailsCreditsArray().push(this.detailsCreditsArrayItem());
  }

  async getOneCustomer(id: any) {
    try {
      const response = await lastValueFrom(
        this.fundingRequestService.getOneCustomer(id, true)
      );
      return response.result; // Assuming 'result' is a property of the response
    } catch (error) {
      // Handle the error appropriately, e.g., logging or rethrowing
      console.error('Error fetching customer data:', error);
      throw error; // Optional: rethrow if you want the caller to handle it
    }
  }

  grantsArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        custno: [data.custno],
        grantCode: [data.grantCode],
        openDate: [data.openDate],
        endDate: [data.endDate],
        grantAmt: [data.grantAmt],
        acceptRete: [data.acceptRete],
      });
    } else {
      return this.getFormBuilder.group({
        custno: [null],
        grantCode: [null],
        openDate: [this.userSession?.appDate],
        endDate: [null],
        grantAmt: [null],
        acceptRete: [{ value: null, disabled: true }],
        availableAmountToGive: [{ value: null, disabled: true }],
      });
    }
  }

  getGrantsArray() {
    return this.customerForm.get('grants') as UntypedFormArray;
  }
  getGrantsFormGroup() {
    return this.customerForm.get('grants') as FormGroup;
  }

  addGrantsArrayItem() {
    this.getGrantsArray().push(this.grantsArrayItem());
  }

  removeGrantsArrayItem(idx: number) {
    this.getGrantsArray().removeAt(idx);
  }

  clearGrantsArrayItem() {
    this.getGrantsArray().removeAt(0);
    this.getGrantsArray().push(this.grantsArrayItem());
  }

  save() {
    if (this.customerForm.invalid) {
      this.tabValidation();
    } else {
      const customerData = this.customerForm.getRawValue();
      for (const key in customerData.info) {
        if (customerData.info[key] instanceof Date) {
          customerData.info[key] = moment(customerData.info[key]).format('DD/MM/YYYY');
        }
      }
      if (!this.isBasicData) {
        for (const key in customerData.credits) {
          if (customerData.credits[key] instanceof Date) {
            customerData.credits[key] = moment(customerData.credits[key]).format(
              'DD/MM/YYYY'
            );
          }
        }
        customerData.grants.forEach((ele) => {
          for (const key in ele) {
            if (ele[key] instanceof Date) {
              ele[key] = moment(ele[key]).format('DD/MM/YYYY');
            }
          }
        });
        customerData.carLicense.forEach((ele) => {
          for (const key in ele) {
            if (ele[key] instanceof Date) {
              ele[key] = moment(ele[key]).format('DD/MM/YYYY');
            }
          }
        });
        customerData.clubCard.forEach((ele) => {
          for (const key in ele) {
            if (ele[key] instanceof Date) {
              ele[key] = moment(ele[key]).format('DD/MM/YYYY');
            }
          }
        });
        customerData.credits.details.forEach((ele) => {
          for (const key in ele) {
            if (ele[key] instanceof Date) {
              ele[key] = moment(ele[key]).format('DD/MM/YYYY');
            }
          }
        });
      }
      if (this.isBasicData) {
        this.fundingRequestService
          .addCustomerBasicData(customerData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (this.isModal) {
              if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
                this.dialogRef.close({
                  cancel: false,
                  confirm: true,
                  newIdno: this.customerForm.get('info.idNumber').value,
                });
              }
            } else {
              this.closeDialog();
            }
          });
      } else {
        this.fundingRequestService
          .addCustomer(customerData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (this.isModal) {
              if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
                this.closeModal();
              }
            } else {
              this.closeDialog();
            }
          });
      }
    }
  }

  changeCreditDate() {
    let open: any;
    let end: any;
    if (typeof this.customerForm.get('credits').get('openDateM').value == 'string') {
      open = this.convertDate(this.customerForm.get('credits').get('openDateM').value);
    } else {
      open = moment(this.customerForm.get('credits').get('openDateM').value).toDate();
    }
    end = moment(this.customerForm.get('credits').get('endDateM').value).toDate();
    if (end < open) {
      this.customerForm
        .get('credits')
        .get('endDateM')
        .setErrors({ endDateGreaterThanOpenDate: true }, { emitEvent: true });
    }
  }

  changeCreditDetailsDate(index) {
    let open: any;
    let end: any;
    if (
      typeof this.getDetailsCreditsArray().at(index).get('openDate').value == 'string'
    ) {
      open = this.convertDate(
        this.getDetailsCreditsArray().at(index).get('openDate').value
      );
    } else {
      open = moment(
        this.getDetailsCreditsArray().at(index).get('openDate').value
      ).toDate();
    }
    end = moment(this.getDetailsCreditsArray().at(index).get('endDate').value).toDate();
    if (end < open) {
      this.getDetailsCreditsArray()
        .at(index)
        .get('endDate')
        .setErrors({ endDateGreaterThanOpenDate: true }, { emitEvent: true });
    }
  }

  convertDate(d) {
    if (d !== null) {
      d = d.split('/');
      let newDate = new Date(d[2] + '/' + d[1] + '/' + d[0]);
      return newDate;
    } else {
      return new Date();
    }
  }

  update() {
    if (this.customerForm.invalid) {
      this.tabValidation();
    } else {
      const customerData = this.customerForm.getRawValue();
      for (const key in customerData.info) {
        if (customerData.info[key] instanceof Date) {
          customerData.info[key] = moment(customerData.info[key]).format('DD/MM/YYYY');
        }
      }
      if (!this.isBasicData) {
        for (const key in customerData.credits) {
          if (customerData.credits[key] instanceof Date) {
            customerData.credits[key] = moment(customerData.credits[key]).format(
              'DD/MM/YYYY'
            );
          }
        }
        customerData.grants.forEach((ele) => {
          for (const key in ele) {
            if (ele[key] instanceof Date) {
              ele[key] = moment(ele[key]).format('DD/MM/YYYY');
            }
          }
        });
        customerData.carLicense.forEach((ele) => {
          for (const key in ele) {
            if (ele[key] instanceof Date) {
              ele[key] = moment(ele[key]).format('DD/MM/YYYY');
            }
          }
        });
        customerData.clubCard.forEach((ele) => {
          for (const key in ele) {
            if (ele[key] instanceof Date) {
              ele[key] = moment(ele[key]).format('DD/MM/YYYY');
            }
          }
        });
        customerData.credits.details.forEach((ele) => {
          for (const key in ele) {
            if (ele[key] instanceof Date) {
              ele[key] = moment(ele[key]).format('DD/MM/YYYY');
            }
          }
        });
      }
      if (this.isBasicData) {
        customerData.info.lastUpdate = this.userSession.appDate;
        this.fundingRequestService
          .updateCustomerBasicData(customerData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (this.isModal) {
              if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
                this.dialogRef.close({
                  cancel: false,
                  confirm: true,
                  newIdno: this.customerForm.get('info.idNumber').value,
                });
              }
            } else {
              this.closeDialog();
            }
          });
      } else {
        this.fundingRequestService
          .updateCustomer(customerData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            if (this.isModal) {
              if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
                this.closeModal();
              }
            } else {
              this.closeDialog();
            }
          });
      }
    }
  }
  onActiveIndexChange(e) {
    this.activeIndex = e;
  }

  tabValidation() {
    if (
      this.customerForm.get('info.stName').invalid ||
      this.customerForm.get('info.ndName').invalid ||
      this.customerForm.get('info.rdName').invalid ||
      this.customerForm.get('info.thName').invalid ||
      this.customerForm.get('indv').invalid 
    ) {
      this.activeIndex = 0;
      console.log(this.customerForm.get('info'));
      this.customerForm.get('info').markAllAsTouched();
      this.customerForm.get('indv').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.customerForm.get('address').invalid) {
      this.activeIndex = 1;
      this.customerForm.get('address').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (this.customerForm.get('addressInIdCard').invalid) {
      this.activeIndex = 2;
      this.customerForm.get('addressInIdCard').markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else if (
      this.customerForm.get('info.phoneNo1').invalid ||
      this.customerForm.get('info.phoneNo2').invalid ||
      this.customerForm.get('info.email').invalid
    ) {
      this.activeIndex = 3;
      this.customerForm.get('info.phoneNo1').markAsTouched();
      this.customerForm.get('info.phoneNo2').markAsTouched();
      this.customerForm.get('info.email').markAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      this.activeIndex = 0;
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    }
  }
  closeModal() {
    this.dialogRef.close({
      cancel: true,
      confirm: true,
      newIdno: this.customerForm.get('info.idNumber').value,
    });
  }
  ngOnDestroy() {
    this.rejectionReasonsService.setCutomerForm(null);
  }
}
