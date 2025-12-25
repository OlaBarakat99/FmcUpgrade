import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { BooksService } from '@microSharedLib/services/books.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';

@Component({
    selector: 'micro-finance-assign-book-item',
    templateUrl: './assign-book-item.component.html',
    styleUrls: ['./assign-book-item.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AssignBookItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  assignBookItemForm!: FormGroup;
  userSession!: LoginResponseModel;
  booksTypesList: any;
  booksAssignToList: any;
  branchesList: any;
  usersList: any;
  branchesFlag: boolean = false;
  assignToChangeFlas: boolean = false;
  loanTypesList: any;
  prodTypeList: any;
  assignedProducts:any;
  constructor(
    injector: Injector,
    private booksService: BooksService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RECIEVE-AND-ASSIGN-BOOKS-ITEM-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createRecieveBooksItemForm();
    this.getParamsOnStart();
    this.getAllLookups();
  }

  async getParamsOnStart() {
    this.getActivatedRoute()
      .params.pipe(untilDestroyed(this))
      .subscribe(async (data) => {
        if (data && data['bookCode']) {
          let allData = (
            await lastValueFrom(this.booksService.getBookByCoe(data['bookCode']))
          )?.result;
          let booksItemData = allData;
          this.populateBasicData(booksItemData);
          this.assignBookItemForm.get('bookCode').setValue(Number(data['bookCode']));

        }
      });
  }

  populateBasicData(booksItemData: any) {
    if (booksItemData) {
      this.assignBookItemForm.get('bookType').setValue(booksItemData.bookType);
      this.assignBookItemForm.get('fromSerial').setValue(booksItemData.fromSerial);
      this.assignBookItemForm.get('toSerial').setValue(booksItemData.toSerial);
      this.assignBookItemForm.get('assignTo').setValue(booksItemData.assignTo);
      this.onAssignToChange(booksItemData.assignTo)
      this.assignBookItemForm.get('assignCode').setValue(booksItemData.assignCode);
      this.booksService.getSingelBook(booksItemData.bookCode).pipe(untilDestroyed(this))
      .subscribe((res:any) => {
        this.assignedProducts = res.result.products
        this.assignedProducts.forEach((item:any, i:any) => {
          this.getAllLoanType(item.prodType, i)
          this.getDataArray().push(this.dataArrayItem(item))
        });
      })
    }
  }

  getAllLookups() {
    this.booksService
      .getAllBooksTypes()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.booksTypesList = data.result.map((x) => {
          return {
            ...x,
            codeId: Number(x.codeId),
          };
        });
      });

    this.booksService
      .getAllBooksAssignTo()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.booksAssignToList = data.result.map((x) => {
          return {
            ...x,
            codeId: Number(x.codeId),
          };
        });
      });

    this.lookupService
      .getAllBranches()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.branchesList = data.result;
      });

    this.lookupService
      .getAllUsers()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.usersList = data.result;
      });

    this.lookupService
      .getAllProduct()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.prodTypeList = data.result.map((x) => {
          return {
            ...x,
            prodType: Number(x.prodType),
          };
        });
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

  createRecieveBooksItemForm() {
    this.assignBookItemForm = this.getFormBuilder.group({
      bookType: [{ value: null, disabled: true }],
      fromSerial: [{ value: null, disabled: true }],
      toSerial: [{ value: null, disabled: true }],
      assignCode: [{ value: null, disabled: true }, [Validators.required]],
      assignTo: [null, [Validators.required]],
      bookCode: [null, [Validators.required]],
      products: this.getFormBuilder.array([]),
    });
  }

  onProductTypeChange(e: any, idx: number) {
    this.getDataArray().at(idx).get('loanType')?.addValidators([Validators.required]);
    this.getDataArray().at(idx).updateValueAndValidity();
    this.getAllLoanType(e.value, idx);
  }

  async getAllLoanType(prodId: any, idx: number) {
    try {
      let res = (await lastValueFrom(this.lookupService.getAllLoanTypeByProduct(prodId)))
        .result;
      this.getDataArray()
        .at(idx)
        .get('list')
        .setValue(res ?? []);
    } catch (error) {
      this.getDataArray().at(idx).get('list').setValue([]);
    }
  }

  onAssignToChange(code) {
    this.assignBookItemForm.get('assignCode').enable();
    if (code == 1) {
      this.branchesFlag = true;
    } else {
      this.branchesFlag = false;
    }
  }

  dataArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        loanType: [data.loanType, [Validators.required]],
        prodType: [data.prodType, [Validators.required]],
        list: [null],
      });
    } else {
      return this.getFormBuilder.group({
        loanType: [null, [Validators.required]],
        prodType: [null, [Validators.required]],
        list: [null],
      });
    }
  }

  getDataArray() {
    return this.assignBookItemForm.get('products') as UntypedFormArray;
  }

  addDataArrayItem() {
    this.getDataArray().push(this.dataArrayItem());
  }

  removeDataArrayItem(idx: number) {
    this.getDataArray().removeAt(idx);
  }

  clearDataArrayItem() {
    this.getDataArray().removeAt(0);
    this.getDataArray().push(this.dataArrayItem());
  }

  closeDialog() {
    this.getRouter().navigate(['/books/recieve-books-item']);
  }

  update() {
    const booksAssignData = this.assignBookItemForm.getRawValue();
    delete booksAssignData.bookType;
    delete booksAssignData.fromSerial;
    delete booksAssignData.toSerial;
    this.booksService
      .booksAssign(booksAssignData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.closeDialog();
        }
      });
  }
}
