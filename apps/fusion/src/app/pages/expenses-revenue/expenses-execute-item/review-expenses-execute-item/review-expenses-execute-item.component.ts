import {
  Component,
  ElementRef,
  Injector,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ExpensesService } from '@microSharedLib/services/expenses.service';
import { FinanceService } from '@microSharedLib/services/finance.service';
import { ImageUtil } from '@microSharedLib/shared/utils/ImageUtil';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-review-expenses-execute-item',
    templateUrl: './review-expenses-execute-item.component.html',
    styleUrls: ['./review-expenses-execute-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class ReviewExpensesExecuteItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  expensesAddForm!: FormGroup;
  userSession!: LoginResponseModel;
  expensesList: any[];
  reviewerNotes: any;
  files = [];
  seq: any;
  balance: number;
  newBalance: number;
  constructor(injector: Injector, private expensesService: ExpensesService, private financeService : FinanceService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.ADD-EXPENSES-ITEM-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAllLookups();

    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createAddExpensesForm();
    this.getParamsOnStart();
    this.getAllCashBoxById();
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data['seq']) {
          this.seq = data['seq'];
          let allData = (
            await lastValueFrom(this.expensesService.getNotApprovedBySeq(data['seq']))
          )?.result[0];
          if (allData) {
            this.expensesAddForm.patchValue(allData);
            this.files = allData?.docs;
            this.getDataArray().clear();
              allData.docs.forEach((ele: any) => {
              this.getDataArray().push(
                this.getFormBuilder.group({
                  pkSeq: [ele.pkSeq],
                  tranSeq: [ele.tranSeq],
                  docPath: [ele.docPath],
                  notes: [{ value: ele.notes, disabled: true}],
                })
              )
            });
            this.expensesAddForm.disable();
          }
        }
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

  getAllLookups() {
    this.expensesService
      .getAllExpensesDefine()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.expensesList = data.result;
      });
  }

  createAddExpensesForm() {
    this.expensesAddForm = this.getFormBuilder.group({
      expAmt: [null],
      documents: this.getFormBuilder.array([
        this.getFormBuilder.group({
          pkSeq: [null],
          tranSeq: [null],
          docPath: [null],
          notes: [null],
        }),
      ]),
      expCode: [null],
      notes: [null],
      refdate: [this.userSession.appDate],
      refno: [null],
      oprAppdate: [null],
      branchNameAr: [null],
      branchNameEn: [null],
      userNameAr: [null],
      userNameEn: [null],
      approveComment:[{value:null,disabled:true}],
    });
  }

  downloadServiceDocument(file: any) {
    this.expensesService
      .downloadDocumentFiles(file.pkSeq)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.getAlertToaster().showToastSuccess('', 'تم تنزيل الملف بنجاح');
          this.saveFileAs(
            ImageUtil.base64ToBlob(data.result, 'application/pdf'),
            'file.pdf'
          );
        }
      });
  }

  getDataArray() {
    return this.expensesAddForm.get('documents') as UntypedFormArray;
  }


  getAllCashBoxById() {
    this.financeService
      .getAllBoxUsers(this.userSession.brCode, this.userSession.usrno)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        this.balance = res.result[0].balance;
        this.newBalance = this.balance - this.expensesAddForm.get('expAmt').value
      });
  }


  closeDialog() {
    this.getRouter().navigate(['/expenses-revenue/expenses-execute-item']);
  }

  confirm() {
      let expensesData = {
        approved: "E",
        notes: this.reviewerNotes,
        seq: this.seq,
      };
      this.expensesService
        .confirmAndRejectExpenses(expensesData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if(data.status === FusionHttpStatus.STATUS_SUCCESS){

            this.closeDialog();
          }
        });
  }
}
