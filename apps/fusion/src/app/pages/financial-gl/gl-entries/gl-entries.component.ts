import {
  Component,
  ElementRef,
  Injector,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { GlEntriesService } from '@microSharedLib/services/gl-entries.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import * as moment from 'moment';
import * as XLSX from 'xlsx';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-gl-entries',
    templateUrl: './gl-entries.component.html',
    styleUrls: ['./gl-entries.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class GlEntriesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  glEntriesForm!: FormGroup;
  userSession!: LoginResponseModel;
  narCodeList = [];
  branchesList = [];
  glNumberList = [];
  currencyList = [];
  TransactionTypeList = [];
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps: Array<string> = [
    'drCr',
    'brCode',
    'glNo',
    'subGl',
    'currencyCode',
    'amt',
    'serviceId',
  ];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;
  activeState: boolean[] = [true, false];
  disable: boolean = true;
  totalCr: number = 0;
  totalDr: number = 0;
  constructor(
    injector: Injector,
    private glEntriesService: GlEntriesService,
    private applicationLookupsService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.GL-ENTRIES-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createGlEntriesForm();
    await this.getScreenPermissionOnStart();
    let changes = this.glEntriesForm
      .get('restrictionRequestList')

      .valueChanges.pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.restrictionRequestArrayChanges();
        this.calTotalDRCrAmount();
      });
  }

  restrictionRequestArrayChanges() {
    this.getRestrictionRequestArray().controls.forEach((control) => {
      if (!control.get('curCode').value) return;
      let index = this.getRestrictionRequestArray().controls.indexOf(control);
      control
        .get('amt')
        .valueChanges.pipe(untilDestroyed(this))
        .subscribe((x) => {
          let currency = this.currencyList.find((ele) => {
            return ele.curcode == control.get('curCode').value;
          });
          let amtLe = x * currency.exRate;
          this.getRestrictionRequestArray().at(index).patchValue({ amtLe: amtLe });
        });

      control
        .get('curCode')
        .valueChanges.pipe(untilDestroyed(this))
        .subscribe((x) => {
          let currency = this.currencyList.find((ele) => {
            return ele.curcode == x;
          });
          let amtLe = control.get('amt').value * currency.exRate;
          this.getRestrictionRequestArray().at(index).patchValue({ amtLe: amtLe });
        });
    });
  }

  calTotalDRCrAmount() {
    const { sumOfDR, sumOfCr } = this.getRestrictionRequestArray().controls.reduce(
      (totals, control) => {
        const selectedDrCr = control.get('drCr')?.value;
        const amount = control.get('amt')?.value;

        if (selectedDrCr === 'DR') {
          totals.sumOfDR += amount;
        } else if (selectedDrCr === 'CR') {
          totals.sumOfCr += amount;
        }
        return totals;
      },
      { sumOfDR: 0, sumOfCr: 0 }
    );

    this.totalDr = sumOfDR;
    this.totalCr = sumOfCr;
    this.disable = sumOfDR !== sumOfCr || sumOfDR === 0 || sumOfCr === 0;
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

  createGlEntriesForm() {
    this.glEntriesForm = this.getFormBuilder.group({
      applyRestrictionRequest: this.getFormBuilder.group({
        narCode: [null, [Validators.required]],
        refDate: [this.userSession.appDate, [Validators.required]],
        refNo: [0, [Validators.required]],
        orgBrCode: [this.userSession.brCode],
        pageId: [213],
        remarks: [null, [Validators.required]],
        userNo: [this.userSession.usrno],
      }),
      restrictionRequestList: this.getFormBuilder.array([
        this.getFormBuilder.group({
          amt: [null, [Validators.required]],
          amtLe: [{ value: null, disabled: true }],
          brCode: [null, [Validators.required]],
          curCode: [1, [Validators.required]],
          drCr: [null, [Validators.required]],
          glNo: [null, [Validators.required]],
          serviceId: [0, [Validators.required]],
          subGl: [0, [Validators.required, CustomValidation.isnumeric]],
        }),
      ]),
    });
  }

  restrictionRequestArray(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        amt: [data.amt],
        amtLe: [data.amtLe],
        brCode: [data.brCode],
        curCode: [1, [Validators.required]],
        drCr: [data.drCr, [Validators.required]],
        glNo: [data.glNo, [Validators.required]],
        serviceId: [data.serviceId, [Validators.required]],
        subGl: [data.subGl, [Validators.required, CustomValidation.isnumeric]],
      });
    } else {
      return this.getFormBuilder.group({
        amt: [0, [Validators.required]],
        amtLe: [{ value: null, disabled: true }],
        brCode: [null, [Validators.required]],
        curCode: [1, [Validators.required]],
        drCr: [null, [Validators.required]],
        glNo: [null, [Validators.required]],
        serviceId: [0, [Validators.required, CustomValidation.isnumeric]],
        subGl: [0, [Validators.required]],
      });
    }
  }

  getRestrictionRequestArray() {
    return this.glEntriesForm.get('restrictionRequestList') as UntypedFormArray;
  }

  addRestrictionRequestArrayItem() {
    this.getRestrictionRequestArray().push(this.restrictionRequestArray());
  }

  removeRestrictionRequestArrayItem(idx: number) {
    this.getRestrictionRequestArray().removeAt(idx);
  }

  getAllLookups() {
    //narCode List
    this.glEntriesService
      .getAllNarCode()
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        this.narCodeList = data.result;
      });
    //narCode List

    //branches
    this.glEntriesService
      .getLovBranches()
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        this.branchesList = data.result;
      });
    //branches

    //gl number
    this.glEntriesService
      .getAllGlNumber()
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        this.glNumberList = data.result;
      });
    //gl number

    //currency
    this.applicationLookupsService
      .getAllCurrency()
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        this.currencyList = data.result;
      });
    //currency

    //transaction types
    this.glEntriesService
      .getAllTransactionTypes()
      .pipe(untilDestroyed(this))
      .subscribe((data: any) => {
        this.TransactionTypeList = data.result;
      });
    //transaction types
  }

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
  }

  onUploadCompanyFileChange(event: any) {
    this.getRestrictionRequestArray().clear();
    this.excelRecords = [];
    if (event.target.files.length !== 0) {
      let file = (event.currentTarget as HTMLInputElement).files[0];

      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        const binarystr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });

        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];

        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

        data.map((item: Array<any>, itemIndex) => {
          this.excelRecords.push({});
          let currentRecord = this.excelRecords[itemIndex];
          item.map((property, propertyIndex) => {
            currentRecord[this.recordProps[propertyIndex]] = property;
          });
          currentRecord.seq = itemIndex;
          currentRecord.glNo = +currentRecord.glNo;
          currentRecord.brCode = +currentRecord.brCode;
          currentRecord.curCode = +currentRecord.currencyCode;
          currentRecord.subGl = +currentRecord.subGl;
          currentRecord.amtLe = +currentRecord.amt * +currentRecord.currencyCode;
        });

        this.excelRecords.forEach((data: any) => {
          this.getRestrictionRequestArray().push(
            this.getFormBuilder.group({
              amt: [data.amt, [Validators.required]],
              amtLe: [{ value: data.amtLe, disabled: true }],
              brCode: [data.brCode, [Validators.required]],
              curCode: [1 || null, [Validators.required]],
              drCr: [data.drCr, [Validators.required]],
              glNo: [data.glNo, [Validators.required]],
              serviceId: [data.serviceId, [Validators.required]],
              subGl: [data.subGl, [Validators.required, CustomValidation.isnumeric]],
            })
          );
        });

        this.activeState[1] = !this.activeState[1];
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  save() {
    console.log(this.getRestrictionRequestArray());
    if (this.getRestrictionRequestArray().invalid) {
      this.getRestrictionRequestArray().markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
      this.activeState[1] = true;
      return;
    }
    if (this.glEntriesForm.invalid) {
      this.glEntriesForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
      this.activeState[0] = true;
    } else {
      const glEntryData = this.glEntriesForm.getRawValue();
        this.glEntriesService
          .createGlEntries(glEntryData)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.closeDialog();
          });
    }
  }

  closeDialog() {
    this.getRouter().navigate(['/dashboard']);
  }
}
