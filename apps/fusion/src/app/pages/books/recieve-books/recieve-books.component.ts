import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { BooksService } from '@microSharedLib/services/books.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ExpensesModel } from '@microSharedLib/core/models/interfaace/Entity/ExpensesModel.interface';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';

@Component({
    selector: 'micro-finance-recieve-books',
    templateUrl: './recieve-books.component.html',
    styleUrls: ['./recieve-books.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RecieveBooksComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: ExpensesModel[] = [];
  tableMenuActions: MenuItem[] = [];
  headerMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('tableHeaderMenu') tableHeaderMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedItem!: any;
  headerItems: any[] = [];

  constructor(injector: Injector, private booksService: BooksService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.RECIEVE-BOOKS-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.getAllBooks();
    this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
  }

  async populateHeaderItems() {
    this.headerItems = [
      {
        id: 'EXPORT-PDF-TEXT',
        label: '',
        icon: 'pi pi-file-pdf mx-1',
        command: () => {
          this.exportToPdf();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      {
        id: 'EXPORT-EXCEL-TEXT',
        label: '',
        icon: 'pi pi-file-excel mx-1',
        command: () => {
          this.exportToExcel();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      {
        id: 'EXPORT-CSV-TEXT',
        label: '',
        icon: 'pi pi-file-excel mx-1',
        command: () => {
          this.exportToCsv();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.EXTRACT
        )),
      },
      { separator: true },
      { label: 'HELP-TEXT', id: 'HELP-TEXT', icon: 'fa fa-question-circle mx-1' },
    ];
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'ASSIGN-MENU-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.assignBook();
        },
      },
      {
        id: 'UN-ASSIGN-MENU-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.UnAssignBook();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.UNASSIGN
        )),
      },
      {
        id: 'BOOK-CANCEL-MENU-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.bookCancel();
        },
        disabled: !(await this.getpermissionService().hasPermission(
          FusionScreenRoles.DELETE
        )),
      },
    ];

    this.headerMenuActions = [
      {
        id: 'RECIEVE-MENU-TEXT',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.recieveBook();
        },
      },
    ];

    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.translateHeaderMenuItems(
      this.headerMenuActions,
      this.headerMenuActions,
      this.messageTranslationPrefix
    );
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(this.headerItems, this.headerItems);
      });
  }

  getAllBooks() {
    this.booksService
      .getAllBooks()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
        this.rowTotalCount = data.result.length;
      });
  }

  translateHeaderMenuItems(
    childeren: MenuItem[],
    outItem: any,
    translationPrefix = this.commonMessages
  ) {
    for (let item of childeren) {
      if (item.separator) continue;
      item.label = this.getTranslation().instant(`${translationPrefix}${item.id}`);
      if (item.items) {
        this.translateHeaderMenuItems(item.items, outItem);
      }
    }
    outItem = [...childeren];
  }

  toggleMenu(e: any, item: any) {
    this.selectedItem = item;
    this.translateHeaderMenuItems(
      this.tableMenuActions,
      this.tableMenuActions,
      this.messageTranslationPrefix
    );
    this.tableMenu.toggle(e);
  }

  toggleHeaderMenu(e: any) {
    this.translateHeaderMenuItems(
      this.headerMenuActions,
      this.headerMenuActions,
      this.messageTranslationPrefix
    );
    this.tableHeaderMenu.toggle(e);
  }

  addExpenses() {
    this.getRouter().navigate(['add'], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  assignBook() {
    this.getRouter().navigate([`assign-book-item/${this.selectedItem.bookCode}`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  recieveBook() {
    this.getRouter().navigate([`recieve-book-item`], {
      relativeTo: this.getActivatedRoute(),
    });
  }

  UnAssignBook() {
    const bookCode = this.selectedItem.bookCode;
    const data = { bookCode };
    this.booksService
      .unAssignBooks(data)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        if(res.status === FusionHttpStatus.STATUS_SUCCESS)
        this.getAllBooks();
      });
  }

  bookCancel() {
    const bookCode = this.selectedItem.bookCode;
    const data = { bookCode };
    this.booksService
      .unDefineBooks(data)
      .pipe(untilDestroyed(this))
      .subscribe((res) => {
        if(res.status === FusionHttpStatus.STATUS_SUCCESS)
        this.getAllBooks();
      });
  }

  exportToPdf() {
    let trans = Object.values(
      this.getTranslation().instant([
        `${this.messageTranslationPrefix}PDF-CODE`,
        `${this.messageTranslationPrefix}PDF-NAME`,
      ])
    ) as string[];

    let objTrans = { expCode: trans[0], name: trans[1] };
    let pdfArray = [];
    this.tableData.forEach((ele: any) => {
      pdfArray.push({
        expCode: ele.expCode,
        name: this.currentLanguage === 'ar' ? ele.nameAr : ele.nameEn,
      });
    });

    this.exportDataTableToPdf(
      ['expCode', 'name'],
      [objTrans, ...pdfArray],
      'Expenses',
      'Expenses'
    );
  }
  exportToExcel() {
    this.exportDataTableToExcel(this.tableData, 'Expenses');
  }
  exportToCsv() {
    this.exportDataTableToCsv(this.tableData, 'Expenses');
  }
}
