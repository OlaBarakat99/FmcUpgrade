import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { BooksService } from '@microSharedLib/services/books.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@Component({
    selector: 'micro-finance-recieve-book-item',
    templateUrl: './recieve-book-item.component.html',
    styleUrls: ['./recieve-book-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RecieveBookItemComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  recieveBookItemForm!: FormGroup;
  userSession!: LoginResponseModel;
  booksTypesList: any;
  recievedBooks: number;
  fromSerial: number;
  recievedPapers: number;

  constructor(injector: Injector, private booksService: BooksService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RECIEVE-AND-ASSIGN-BOOKS-ITEM-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createRecieveBooksItemForm();
    this.getAllLookups();
  }

  getAllLookups() {
    this.booksService
      .getAllBooksTypes()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.booksTypesList = data.result;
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
    this.recieveBookItemForm = this.getFormBuilder.group({
      bookType: [null, [Validators.required]],
      recievedBooks: [null, [Validators.required]],
      fromSerial: [null, [Validators.required]],
      recievedPapers: [null, [Validators.required]],
      serials: this.getFormBuilder.array([
        this.getFormBuilder.group({
          fromSerial: [{ value: null, disabled: true }],
          toSerial: [{ value: null, disabled: true }],
        }),
      ]),
    });
  }

  OnFieldsChange() {

    this.recievedBooks = this.recieveBookItemForm.get('recievedBooks').value;
    this.fromSerial = this.recieveBookItemForm.get('fromSerial').value;
    this.recievedPapers = this.recieveBookItemForm.get('recievedPapers').value;

    if (this.recievedBooks && this.fromSerial && this.recievedPapers) {
      this.getDataArray().clear();
      let currentFrom = this.fromSerial;

      for (let i = 0; i < this.recievedBooks; ++i) {
        const toSerial = currentFrom + this.recievedPapers;
        this.getDataArray().push(
          this.getFormBuilder.group({
            fromSerial: [{ value: currentFrom, disabled: true }],
            toSerial: [{ value: toSerial, disabled: true }],
          })
        );
        currentFrom = toSerial + 1;
      }
    }
  }

  getDataArray() {
    return this.recieveBookItemForm.get('serials') as UntypedFormArray;
  }

  closeDialog() {
    this.getRouter().navigate(['/books/recieve-books-item']);
  }

  update() {
    const booksDefineData = this.recieveBookItemForm.getRawValue();
    delete booksDefineData.recievedBooks;
    delete booksDefineData.fromSerial;
    delete booksDefineData.recievedPapers;
    this.booksService
      .booksDefine(booksDefineData)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.status === FusionHttpStatus.STATUS_SUCCESS) {
          this.closeDialog();
        }
      });
  }
}
