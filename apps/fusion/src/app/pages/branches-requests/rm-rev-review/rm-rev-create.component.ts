import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { EndOfDayService } from '@microSharedLib/services/end-of-day.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Table } from 'primeng/table';
import { FusionScreenRoles } from '@microSharedLib/core/models/enum/FusionModuleScreens.model';
import { FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { FusionHttpStatus } from '@microSharedLib/core/models/enum/FusionHttpStatus.enum';
import { ProductsEntity } from '@microSharedLib/core/models/interfaace/Entity/ProductsEntity.interface';
import { BranchesRequestsService } from '@microSharedLib/services/branches-requests.service';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';

@Component({
    selector: 'micro-finance-rm-rev-create',
    templateUrl: './rm-rev-create.component.html',
    styleUrls: ['./rm-rev-create.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class RmRevCreateComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableData: ProductsEntity[] = [];
  tableMenuActions: MenuItem[] = [];
  @ViewChild('tableMenu') tableMenu!: Menu;
  @ViewChild('dt') dt!: Table;
  selectedRow!: any;
  headerItems: any[] = [];
  searchForm!: FormGroup;
  constructor(
    injector: Injector,
    private branchesRequestsService: BranchesRequestsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CHECK-CREATE-REV-RM-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.queryRM();
    await this.getScreenPermissionOnStart();
    await this.populateHeaderItems();
    this.populateTableMenu();
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
        this.translateHeaderMenuItems(
          this.tableMenuActions,
          this.tableMenuActions,
          this.commonMessages
        );
        this.translateHeaderMenuItems(
          this.headerItems,
          this.headerItems,
          this.commonMessages
        );
      });
  }

  async populateTableMenu() {
    this.tableMenuActions = [
      {
        id: 'CONFIRM-ACTION',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.confirmAction();
        },
      },
      {
        id: 'REJECT-ACTION',
        label: '',
        icon: 'pi pi-pencil mx-2',
        command: () => {
          this.rejectAction();
        },
      },
    ];

    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.translateHeaderMenuItems(this.headerItems, this.headerItems);
  }

  async populateHeaderItems() {
    this.headerItems = [];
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
    this.selectedRow = item;
    this.translateHeaderMenuItems(this.tableMenuActions, this.tableMenuActions);
    this.tableMenu.toggle(e);
  }

  queryRM() {
    this.branchesRequestsService
      .reviewRevExpRM()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.tableData = data.result;
          console.log(this.tableData);
        }
      });
  }

  confirmAction() {
    const payload = {
      actionType : 1,
      tranType: this.selectedRow.tranType,
      seq: this.selectedRow.seq,
    };
    this.branchesRequestsService
        .postReviewRevExpRM(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.queryRM()
          }
        });
  }
  rejectAction(){
    const payload = {
      actionType : 2,
      tranType: this.selectedRow.tranType,
      seq: this.selectedRow.seq,
    };
    this.branchesRequestsService
        .postReviewRevExpRM(payload)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data && data.status === FusionHttpStatus.STATUS_SUCCESS) {
            this.queryRM()
          }
        });
  }
}
