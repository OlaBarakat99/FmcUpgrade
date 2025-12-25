import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { PortfolioService } from '@microSharedLib/services/portfolio.service';
import { UpdateUserDataService } from '@microSharedLib/services/update-user-data.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import { forkJoin, lastValueFrom } from 'rxjs';
import { Accordion } from 'primeng/accordion';
import { tick } from '@angular/core/testing';
@Component({
    selector: 'micro-finance-users-add-edit',
    templateUrl: './users-add-edit.component.html',
    styleUrls: ['./users-add-edit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class UsersAddEditComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  activeIndex: number = 0;

  editObject: any = {};
  usersForm!: FormGroup;
  riskForm!: FormGroup;
  riskLoDataEntityList!: FormGroup;
  userSession!: LoginResponseModel;
  branchsList = [];
  departmentsList = [];
  userJopsList = [];
  parentList = [];
  employeStatusList = [];
  userBlockList = [];
  superUserList = [];
  rolesList = [];
  branchesList = [];
  productTypesList = [];
  loanTypesList = [];
  RisksLoanTypesList = [];
  glBoxTypesList = [];
  glNumbersList = [];
  subGlNumbersList = [];
  currenciesList = [];
  entryMethodList = [];
  renewList = [];
  closeFlagList = [];
  reasonFlagList = [];
  branchConnected: boolean = false;
  @ViewChild('financAccordion') financAccordion!: Accordion;
  accordionAxtiveIdx = 0;
  noriskLoData = false;
  tabIndex: any;
  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private updateUserDataService: UpdateUserDataService,
    private financeService: FinanceService,
    private portfolioService: PortfolioService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.USERS-ADD-EDIT-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getParamsOnStart();
    this.createUsersForm();
    this.createRiskForm();
    this.getAllLookups();
    this.getScreenPermissionOnStart();
  }

  async ngAfterViewInit() {
    // this.usersForm.get('productsUsers').valueChanges.subscribe((x) => {
    //   this.changeProdType(null, x[0].prodType);
    // });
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
          let allData = (await lastValueFrom(this.lookupService.getOneUser(data['id'])))
            ?.result;
          let userData = allData;
          this.getLovUserByTitleBrcode(userData.brcode, userData.jobCode);
          console.log(allData);

          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.usersForm.disable({ emitEvent: true });
            this.getDataOnStart(allData);
            userData.usersForm.get('cashBox').controls.forEach((ele: any) => {
              ele.disable({ emitEvent: true });
            });
          } else {
            this.isEditMode = 'UPDATE';
            this.getDataOnStart(allData);
            this.getBlockedStatus(this.usersForm.get('activeFlag').value);
          }
        } else {
          this.isEditMode = 'INSERT';
          this.getAllProductType();
        }
      });
  }
  getDataOnStart(usersData: any) {
    this.getAllProductType();
    forkJoin([
      this.lookupService.getDomainSystemAllEntry(),
      this.lookupService.getDomainSystemLoanStatus(),
      this.lookupService.getDomainSystemBranchRisk(),
      this.lookupService.getDomainSystemBranchReason(),
    ])
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.entryMethodList = data[0].result;
        this.renewList = data[1].result;
        this.closeFlagList = data[2].result;
        this.reasonFlagList = data[3].result;
        this.populateBasicData(usersData);
      });
    this.usersForm.get('brcode').disable();
  }

  populateBasicData(userData: any) {
    userData.cashBox?.forEach((element) => {
      this.financeService.getSubGlNumber(element.glNo).subscribe((data) => {
        this.subGlNumbersList = data.result;
      });
    });
    this.usersForm.get('roleId').setValue(userData.roleId);
    if (userData.productsUsers.length > 0) {
      this.getProductsDataArray().clear();
      userData.productsUsers.forEach((element, index) => {
        this.lookupService.getAllLoanTypeByProduct(element.prodType).subscribe((data) => {
          this.getProductsDataArray().push(
            this.getFormBuilder.group({
              prodType: [element.prodType, [Validators.required]],
              loanType: [element.loanType, [Validators.required]],
              requiredAmt: [element.requiredAmt, [Validators.required]],
              requiredNoOfKst: [element.requiredNoOfKst, [Validators.required]],
              usrno: [element.usrno],
              loanTypesList: [data?.result],
            })
          );
        });
      });
    }
    this.usersForm.patchValue(userData);
    if (userData.brcode === this.userSession.hq) {
      this.branchConnected = true;
    } else {
      this.branchConnected = false;
    }
  }

  onProductTypeRiskChange(e: any, idx: number) {
    this.getRiskArray().at(idx).updateValueAndValidity();
  }

  handleTabChange(e) {
    this.tabIndex = e.index;
    if (this.tabIndex == 2) {
      this.getRiskData();
    }
    if (this.tabIndex == 1) {
      this.getGlBoxData();
    }
  }

  getGlBoxData() {
    let userNumber = this.usersForm.get('usrno').value;
    if (userNumber) {
      this.financeService.getAllBoxUsersByUserNumber(userNumber).subscribe((response) => {
        this.getGlBoxesDataArray().push(this.glBoxesDataArrayItem(response?.result[0]));
        this.getGlBoxesDataArray().controls.forEach((ele: any) => {
          ele.disable({ emitEvent: true });
          console.log(ele);
        });
      });
    }
  }

  getRiskData() {
    if (this.isEditMode == 'UPDATE') {
      let usrNo = this.usersForm.get('usrno').value;
      this.portfolioService.getUserRiskByUsrNo(usrNo).subscribe((data) => {
        if (data.result) {
          this.populateRiskData(data.result);
        }
      });
    }
  }

  populateRiskData(data: any) {
    this.getRiskArray().clear();
    data.forEach(async (ele: any) => {
      let res = (
        await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(ele.prodType))
      ).result;
      this.getRiskArray().push(
        this.getFormBuilder.group({
          seq: [ele.seq],
          prodType: [{ value: String(ele.prodType).valueOf(), disabled: true }],
          loanType: [{ value: ele.loanType, disabled: true }],
          entryMethod: [{ value: ele.entryMethod, disabled: true }],
          renew: [{ value: ele.renew, disabled: true }],
          closedFlag: [ele.closedFlag],
          reasonFlag: [String(ele.reasonFlag).valueOf()],
          notes: [ele.notes],
          selectedItems: [res],
        })
      );
    });
    this.riskForm.updateValueAndValidity({ emitEvent: true });
  }

  getRiskArray() {
    return this.riskForm.get('riskLoData') as UntypedFormArray;
  }

  createRiskForm() {
    this.riskForm = this.getFormBuilder.group({
      riskLoData: this.getFormBuilder.array([]),
    });
  }

  createUsersForm() {
    this.usersForm = this.getFormBuilder.group({
      nameAr: [
        null,
        [
          Validators.required,
          CustomValidation.isArabicOnly,
          CustomValidation.startWithSpace,
        ],
      ],
      nameEn: [
        null,
        [
          Validators.required,
          CustomValidation.isEnglishOnly,
          CustomValidation.startWithSpace,
        ],
      ],
      mobileNo: [null, [Validators.required, CustomValidation.startWith01Validator]],
      userId: [null, [Validators.required, CustomValidation.isnumeric]],
      email: [null, [Validators.required, CustomValidation.isEmail]],
      brcode: [null, [Validators.required]],
      departmentId: [null],
      createdDate: [
        { value: this.userSession.appDate, disabled: true },
        [Validators.required],
      ],

      blockedStausNameAr: [null],
      blockedStausNameEn: [null],
      branchNameAr: [null],
      branchNameEn: [null],

      jobCode: [null, [Validators.required]],
      parentUsrno: [null],
      activeFlag: ['Y', [Validators.required]],
      blocked: [{ value: 'N', disabled: true }],
      superUser: ['N', [Validators.required]],
      experinceMonths: [{ value: 0, disabled: false }, [Validators.required]],
      hireDate: [this.userSession.appDate, [Validators.required]],
      roleId: [[], Validators.required],
      userType: ['EMP'],
      userIdNo: [null, [Validators.required, CustomValidation.isValidNationalId]],
      usrno: [null],
      endDate: [null],
      productsUsers: this.getFormBuilder.array([
        this.getFormBuilder.group({
          brCode: [null],
          prodType: [null, [Validators.required]],
          loanType: [null, [Validators.required]],
          requiredAmt: [null, [Validators.required]],
          requiredNoOfKst: [null, [Validators.required]],
          usrno: [null],
          loanTypesList: [[]],
        }),
      ]),
      cashBox: this.getFormBuilder.array([
        this.getFormBuilder.group({
          balance: [{ value: null, disabled: true }],
          boxName: [null],
          boxType: [null],
          brCode: [null],
          curCode: [null],
          glNo: [null],
          subGl: [0],
          usrNo: [null],
        }),
      ]),
      mcCode: [this.userSession.mcCode],
      incentive: this.getFormBuilder.group({
        // additionalAmt: [{ value: 0, disabled: true }],
        calcDate: [{ value: 0, disabled: true }],
        discountsAmt: [{ value: 0, disabled: true }],
        incentiveCollectionAmt: [{ value: 0, disabled: true }],
        incentiveFinalAmt: [{ value: 0, disabled: true }],
        incentiveIssueAmt: [{ value: 0, disabled: true }],
        incentiveRequestAmt: [{ value: 0, disabled: true }],
        incentiveTotalAmt: [{ value: 0, disabled: true }],
        incentiveTransportationAmt: [{ value: 0, disabled: true }],
        incentiveWfAmt: [{ value: 0, disabled: true }],
        otherIncentive: [{ value: 0, disabled: true }],
        paymentRate: [{ value: 0, disabled: true }],
        pfPaymentRate: [{ value: 0, disabled: true }],
        riskRate: [{ value: 0, disabled: true }],
        usrno: 0,
      }),
      adminUserbrcode: [[]],
    });

    let sum =
      this.usersForm.get('incentive').get('incentiveTransportationAmt').value +
      this.usersForm.get('incentive').get('incentiveWfAmt').value;
    this.usersForm.get('incentive').get('otherIncentive').setValue(sum);
  }

  getAllLookups() {
    //branches
    this.lookupService.getAllbranches().subscribe((data) => {
      this.branchsList = data.result;
    });
    //branches

    //departments
    this.lookupService.getOneBasicData('DEPARTMENT').subscribe((data) => {
      this.departmentsList = data.result.map((x) => {
        return {
          ...x,
          codeId: parseInt(x.codeId),
        };
      });
    });
    //departments

    //jops
    this.lookupService.getOneBasicData('USER_JOB').subscribe((data) => {
      this.userJopsList = data.result;
    });
    //jops

    //parent

    //employe status
    this.lookupService.getEmployeStatus().subscribe((data) => {
      this.employeStatusList = data.result;
    });
    //employe status

    //user block
    this.lookupService.getEmployeUserBlock().subscribe((data) => {
      this.userBlockList = data.result;
      console.log(this.userBlockList);
    });
    //user block

    //super user
    this.lookupService.getYesOrNoLookup().subscribe((data) => {
      this.superUserList = data.result;
    });
    //super user

    //roles lookup
    this.lookupService.getDomainSystemRoles().subscribe((data) => {
      this.rolesList = data.result;
    });
    //roles lookup

    //gl box types
    this.financeService.getGlBoxesTypes().subscribe((data) => {
      this.glBoxTypesList = data.result;
    });
    //gl box types

    //gl number
    this.financeService.getGlNumber().subscribe((data) => {
      this.glNumbersList = data.result;
    });
    //gl number
    //Currency
    this.lookupService.getAllCurrency().subscribe((data) => {
      this.currenciesList = data.result;
    });
    //Currency
  }

  getLovUserByTitleBrcode(brCode: any, jobCode: any) {
    const Param = { brCode: brCode, jobCode: jobCode };
    console.log(Param);
    this.lookupService
      .getLovUserByTitleBrcode(Param.brCode, Param.jobCode)
      .pipe(untilDestroyed(this))
      .subscribe((res: any) => {
        if (res.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.parentList = res.result;
        } else {
          this.toasterService.showToastError('', res.errors[0].msg);
        }
      });
  }
  updateParentList() {
    this.parentList = [];
    const brCode = this.usersForm.get('brcode')?.value;
    const jobCode = this.usersForm.get('jobCode')?.value;
    console.log(brCode);
    if (brCode != null && jobCode != null) {
      this.getLovUserByTitleBrcode(brCode, jobCode);
    } else {
      this.parentList = [];
    }
  }
  getBlockedStatus(event: any) {
    event.value === 'Y'
      ? this.usersForm.get('blocked').setValue('N')
      : this.usersForm.get('blocked').setValue('Y');
  }

  changeProdType(event, i) {
    //get loan Types
    const value = this.getProductsDataArray().value;

    value[i].loanType = null;
    this.usersForm.get('productsUsers').setValue([...value]);
    if (event) {
      let prodArray = [];
      value.forEach((z) => {
        if (z.prodType === event.value && z.loanType !== null) {
          prodArray.push(z.loanType);
        }
      });
      this.lookupService.getAllLoanTypeByProduct(event.value).subscribe((data) => {
        let loanTypeListFilterd = data.result.filter((x) => {
          if (!prodArray.includes(x.loanType)) return x;
        });
        this.getProductsDataArray()
          .at(i)
          .get('loanTypesList')
          .setValue(loanTypeListFilterd ?? []);
      });
    }
    //get loan Types
  }

  changeRisksProdType(event) {
    //get loan Types
    this.lookupService.getAllLoanTypeByProduct(event.value).subscribe((data) => {
      this.RisksLoanTypesList = data.result;
    });
    //get loan Types
  }

  getAllProductType() {
    this.lookupService
      .getAllProduct()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.productTypesList = data.result.map((x) => {
          return {
            ...x,
            prodType: parseInt(x.prodType),
          };
        });
      });
  }

  changeGlNumber(event) {
    //subGl Number
    this.financeService.getSubGlNumber(event.value).subscribe((data) => {
      this.subGlNumbersList = data.result;
    });
    //subGl Number
  }

  productUsersArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        prodType: [data.prodType, [Validators.required]],
        loanType: [data.loanType, [Validators.required]],
        requiredAmt: [data.requiredAmt, [Validators.required]],
        requiredNoOfKst: [data.requiredNoOfKst, [Validators.required]],
        usrno: [data.usrno],
        loanTypesList: [data.result],
      });
    } else {
      return this.getFormBuilder.group({
        prodType: [null, [Validators.required]],
        loanType: [null, [Validators.required]],
        requiredAmt: [null, [Validators.required]],
        requiredNoOfKst: [null, [Validators.required]],
        usrno: [null],
        loanTypesList: [[]],
      });
    }
  }

  riskLoDataEntityArrayItem(data?: any) {
    // if (data) {
    return this.getFormBuilder.group({
      brcode: [data.brcode],
      closedFlag: [data.closedFlag],
      entryMethod: [data.entryMethod],
      loanType: [data.loanType],
      notes: [data.notes],
      prodType: [data.prodType],
      reasonFlag: [data.reasonFlag],
      renew: [data.renew],
      usrno: [data.usrno],
    });
    // } else {
    //   return this.getFormBuilder.group({
    //     // brcode: [null],
    //     // closedFlag: [null],
    //     // entryMethod: [null],
    //     // loanType: [null],
    //     // notes: [null],
    //     // prodType: [null],
    //     // reasonFlag: [null],
    //     // renew: [null],
    //     // usrno: [null],
    //   });
    // }
  }
  // getRolesDataArray() {
  //   return this.usersForm.get('roleId') as UntypedFormArray;
  // }

  getProductsDataArray() {
    return this.usersForm.get('productsUsers') as UntypedFormArray;
  }

  getGlBoxesDataArray() {
    return this.usersForm.get('cashBox') as UntypedFormArray;
  }

  glBoxesDataArrayItem(data?: any) {
    this.getGlBoxesDataArray().removeAt(0);
    if (data) {
      return this.getFormBuilder.group({
        balance: [{ value: data.balance, disabled: true }],
        boxName: [data.boxName],
        boxType: [data.boxType],
        brCode: [data.brCode],
        curCode: [data.curCode],
        glNo: [data.glNo],
        subGl: [data.subGl],
        usrNo: [data.usrNo],
      });
    } else {
      return this.getFormBuilder.group({
        balance: [{ value: null, disabled: true }],
        boxName: [null],
        boxType: [null],
        brCode: [null],
        curCode: [null],
        glNo: [null],
        subGl: [0],
        usrNo: [null],
      });
    }
  }

  removegetGlBoxesData() {
    let cashBoxObj = this.usersForm.get('cashBox').value;
    if (this.usersForm.get('cashBox').valid) {
      this.financeService.deleteGlCash(cashBoxObj[0]).subscribe((x) => {
        this.usersForm.get('cashBox').setValue([
          {
            boxType: null,
            subGl: null,
            glNo: null,
            curCode: null,
            balance: null,
            boxName: null,
            brCode: null,
            usrNo: null,
          },
        ]);
      });
    } else {
      this.usersForm.get('cashBox').setValue([
        {
          boxType: null,
          subGl: null,
          glNo: null,
          curCode: null,
          balance: null,
          boxName: null,
          brCode: null,
          usrNo: null,
        },
      ]);
    }
  }

  addProductUsersDataArrayItem() {
    if (this.getProductsDataArray().value.length > 0) {
      if (
        this.getProductsDataArray().value[this.getProductsDataArray().value.length - 1]
          .prodType != null &&
        this.getProductsDataArray().value[this.getProductsDataArray().value.length - 1]
          .loanType != null &&
        this.getProductsDataArray().value[this.getProductsDataArray().value.length - 1]
          .requiredAmt != null &&
        this.getProductsDataArray().value[this.getProductsDataArray().value.length - 1]
          .requiredNoOfKst != null
      ) {
        this.getProductsDataArray().push(this.productUsersArrayItem());
      } else {
        this.getAlertToaster().showToastWarn('', 'Please complete product data');
      }
    } else {
      this.getProductsDataArray().push(this.productUsersArrayItem());
    }
  }

  removeProductUsersDataArrayItem(index: any) {
    this.getProductsDataArray().removeAt(index);
  }

  closeDialog() {
    this.getRouter().navigate(['/lookups/users']);
  }

  onActiveIndexChange(e: any) {
    this.accordionAxtiveIdx = e;
    this.financAccordion.activeIndex = e;
  }
  save() {
    if (
      this.usersForm.get('nameAr')?.invalid ||
      this.usersForm.get('email')?.invalid ||
      this.usersForm.get('userId')?.invalid ||
      this.usersForm.get('brcode')?.invalid ||
      this.usersForm.get('createdDate')?.invalid
    ) {
      this.getAlertToaster().showToastWarn('', 'Please complete user data');
      this.usersForm.markAllAsTouched();
      this.financAccordion.activeIndex = 0;
      return;
    }
    if (
      this.usersForm.get('jobCode')?.invalid ||
      this.usersForm.get('activeFlag')?.invalid ||
      this.usersForm.get('superUser')?.invalid ||
      this.usersForm.get('experinceMonths')?.invalid ||
      this.usersForm.get('hireDate')?.invalid
    ) {
      this.getAlertToaster().showToastWarn('', 'Please complete user jop data');
      this.usersForm.markAllAsTouched();
      this.financAccordion.activeIndex = 1;
      return;
    }
    if (this.usersForm.get('productsUsers')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete products data');
      this.usersForm.get('productsUsers')?.markAllAsTouched();
      this.financAccordion.activeIndex = 4;
      return;
    }
    if (this.usersForm.get('cashBox')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete cash box');
      this.usersForm.get('cashBox')?.markAllAsTouched();
      this.financAccordion.activeIndex = 5;
      return;
    }
    if (this.usersForm.get('riskLoData')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete risk Entity List');
      this.usersForm.get('riskLoData')?.markAllAsTouched();
      this.financAccordion.activeIndex = 6;
      return;
    }

    if (this.usersForm.get('incentive')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete incentive');
      this.usersForm.get('incentive')?.markAllAsTouched();
      this.financAccordion.activeIndex = 7;
      return;
    }
    if (this.usersForm.invalid) {
      this.usersForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const usersData = this.usersForm.getRawValue();
      console.log(usersData);
      if (usersData.riskLoData?.length > 0 && this.noriskLoData == false) {
        usersData.riskLoData.forEach((element) => {
          element.brcode = usersData.brcode;
          element.usrno = usersData.usrno;
        });
      } else if (this.noriskLoData == true) {
        usersData.riskLoData = [];
      }

      usersData.cashBox?.forEach((element) => {
        element.usrNo = usersData.usrno;
        element.brCode = usersData.brcode;
      });
      this.lookupService
        .createUser({
          ...usersData,
          createdDate:
            usersData.createdDate instanceof Date
              ? moment(usersData.createdDate).format('DD/MM/YYYY')
              : usersData.createdDate,
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.status == FusionHttpStatus.STATUS_FAILURE) {
            this.getAlertToaster().showToastError('', data.errors[0]?.msg);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
  }

  updateCurrentTab() {
    if (this.tabIndex == 2) this.updateRisk();
    if (this.tabIndex == 1) this.updateGlBox();
    else this.update();
  }

  updateGlBox() {
    const glBoxObj = this.usersForm.getRawValue().cashBox[0];
    if (!glBoxObj.boxType || !glBoxObj.curCode || !glBoxObj.glNo) {
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      glBoxObj.usrNo = this.usersForm.get('usrno').value;
      glBoxObj.brCode = this.usersForm.get('brcode').value;
      this.financeService.createGlCash(glBoxObj).subscribe((data) => {
        this.getAlertToaster().showToastSuccess(
          '',
          this.Locz(`${this.commonMessages}UPDATED-TEXT`)
        );
        this.activeIndex = 0;
      });
    }
  }

  updateRisk() {
    if (this.riskForm.invalid) {
      this.riskForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn(
        '',
        this.Locz(`${this.commonMessages}FILL-FORM-ERROR`)
      );
    } else {
      const riskObj = this.riskForm.getRawValue().riskLoData.map((x: any) => {
        return {
          seq: x.seq,
          reasonFlag: Number(x.reasonFlag),
          closedFlag: x.closedFlag,
          notes: x.notes,
        };
      });
      this.portfolioService.updateUserRisk(riskObj).subscribe((data) => {
        this.getAlertToaster().showToastSuccess(
          '',
          this.Locz(`${this.commonMessages}UPDATED-TEXT`)
        );
        this.activeIndex = 0;
      });
      return;
    }
  }

  update() {
    if (
      this.usersForm.get('nameAr')?.invalid ||
      this.usersForm.get('email')?.invalid ||
      this.usersForm.get('userId')?.invalid ||
      this.usersForm.get('brcode')?.invalid ||
      this.usersForm.get('createdDate')?.invalid
    ) {
      this.getAlertToaster().showToastWarn('', 'Please complete user data');
      this.usersForm.markAllAsTouched();
      this.financAccordion.activeIndex = 0;
      return;
    }
    if (
      this.usersForm.get('jobCode')?.invalid ||
      this.usersForm.get('activeFlag')?.invalid ||
      this.usersForm.get('superUser')?.invalid ||
      this.usersForm.get('experinceMonths')?.invalid ||
      this.usersForm.get('hireDate')?.invalid
    ) {
      this.getAlertToaster().showToastWarn('', 'Please complete user jop data');
      this.usersForm.markAllAsTouched();
      this.financAccordion.activeIndex = 1;
      return;
    }
    if (this.usersForm.get('productsUsers')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete products data');
      this.usersForm.get('productsUsers')?.markAllAsTouched();
      this.financAccordion.activeIndex = 4;
      return;
    }
    // if (this.usersForm.get('cashBox')?.invalid) {
    //   this.getAlertToaster().showToastWarn('', 'Please complete cash box');
    //   this.usersForm.get('cashBox')?.markAllAsTouched();
    //   this.financAccordion.activeIndex = 5;
    //   return;
    // }
    if (this.usersForm.get('riskLoData')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete risk Entity List');
      this.usersForm.get('riskLoData')?.markAllAsTouched();
      this.financAccordion.activeIndex = 6;
      return;
    }

    if (this.usersForm.get('incentive')?.invalid) {
      this.getAlertToaster().showToastWarn('', 'Please complete incentive');
      this.usersForm.get('incentive')?.markAllAsTouched();
      this.financAccordion.activeIndex = 7;
      return;
    }
    if (this.usersForm.invalid) {
      this.usersForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const usersData = this.usersForm.getRawValue();
      usersData.productsUsers.forEach((res) => delete res.loanTypesList);
      delete usersData.cashBox;
      // usersData.cashBox.forEach((element) => {
      //   element.usrNo = usersData.usrno;
      //   element.brCode = usersData.brcode;
      // });
      // if (usersData.riskLoData.length > 0 && this.noriskLoData == false) {
      //   usersData.riskLoData.forEach((element) => {
      //     element.brcode = usersData.brcode;
      //     element.usrno = usersData.usrno;
      //   });
      // } else if (this.noriskLoData == true) {
      //   usersData.riskLoData = [];
      // }
      this.lookupService
        .updateUser(usersData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.status == FusionHttpStatus.STATUS_FAILURE) {
            this.getAlertToaster().showToastError('', data.errors[0].msg);
          } else if (data.result?.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.closeDialog();
          }
        });
    }
  }
}
