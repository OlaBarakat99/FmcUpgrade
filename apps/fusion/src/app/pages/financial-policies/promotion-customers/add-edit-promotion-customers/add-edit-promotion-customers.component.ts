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
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FinancialPoliciesService } from '@microSharedLib/services/financial-policies.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { restrictionRequestModel } from '@microSharedLib/core/models/interfaace/Entity/restrictionRequest.interface';
import * as XLSX from 'xlsx';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-add-edit-promotion-customers',
    templateUrl: './add-edit-promotion-customers.component.html',
    styleUrls: ['./add-edit-promotion-customers.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditPRomotionCustomersComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'VIEW' = 'INSERT';
  userSession!: LoginResponseModel;
  promotionForm!: FormGroup;
  promotionList: any = [];
  excelRecords: Array<restrictionRequestModel | any> = [];
  recordProps: Array<string> = [''];
  selectedUploadFile: any = null;
  @ViewChild('uploadFileItem') uploadFileItem: ElementRef<HTMLInputElement>;

  constructor(injector: Injector, private financeService: FinancialPoliciesService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.PROMOTION-CUSTOMERS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createPromotionForm();
    this.getAllLookups();
    this.getScreenPermissionOnStart();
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

  createPromotionForm() {
    this.promotionForm = this.getFormBuilder.group({
      codeId: [null, [Validators.required]],
      data: this.getFormBuilder.array([
        this.getFormBuilder.group({
          data: [null],
        }),
      ]),
    });
  }

  dataItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        data: [data.data],
      });
    } else {
      return this.getFormBuilder.group({
        data: [null],
      });
    }
  }

  getDataArray() {
    return this.promotionForm.get('data') as UntypedFormArray;
  }

  addDataGroup() {
    this.getDataArray().push(this.dataItem());
  }

  removeDataGroup(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearProductDeatilsDataGroup() {
    this.getDataArray().removeAt(0);
    this.getDataArray().push(this.dataItem());
  }

  getAllLookups() {
    this.financeService
      .getAllPromotions()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.promotionList = data.result;
      });
  }

  closeDialog() {
    this.getRouter().navigate(['/financial-policies/promotion-customers']);
  }

  spanClicked() {
    this.uploadFileItem.nativeElement.click();
  }

  onUploadCompanyFileChange(event: any) {
    this.getDataArray().clear();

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
        if (data) {
          this.getDataArray().clear();

          data.map((item: any) => {
            if (item.length >= 1) {
              this.getDataArray().push(
                this.getFormBuilder.group({
                  data: [...item],
                })
              );
            }
          });
        }
      };
    } else {
      this.toasterService.showToastWarn('', 'Please Select File');
    }
  }

  update() {
    if (this.promotionForm.invalid) {
      this.promotionForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      let promotionData = this.promotionForm.getRawValue();
      let keys = ['data'];
      promotionData.data = promotionData.data.flatMap((object) =>
        keys.map((element) => object[element])
      );
      this.financeService
        .updatePromotionCustomers(promotionData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data.status == FusionHttpStatus.STATUS_EXCEPTION) {
            this.getAlertToaster().showToastError('', data.messages[0]);
          } else if (data.result.P_ERR_CODE > 0) {
            this.getAlertToaster().showToastError('', data.result.P_ERR_MSG);
          } else if (data.status == 'FAILURE') {
            this.getAlertToaster().showToastError('', 'failure');
          } else if (data.status == FusionHttpStatus.STATUS_SUCCESS) {
            this.getAlertToaster().showToastSuccess('', 'Promotion Updated Successfully');
            this.closeDialog();
          }
        });
    }
  }
}
