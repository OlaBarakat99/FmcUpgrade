import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ServiceQueryService } from '@microSharedLib/services/service-query.service';
import { Utils } from '@microSharedLib/shared/utils/Util';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { FormGroup } from '@angular/forms';
import * as moment from 'moment';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { DialogService } from 'primeng/dynamicdialog';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { AddEditUpdateFundSegmentationComponent } from './add-edit-update-fund-segmentation/add-edit-update-fund-segmentation.component';

@Component({
    selector: 'micro-finance-update-fund-segmentation',
    templateUrl: './update-fund-segmentation.component.html',
    styleUrls: ['./update-fund-segmentation.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class UpdateFundSegmentationComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  tableMenuActions: MenuItem[] = [];
  userSession!: LoginResponseModel;
  tableData: any = [];
  selectedRow!: any;
  searchForm!: FormGroup;
  @ViewChild('dt') dt!: Table;
  @ViewChild('tableMenu') tableMenu!: Menu;
  disableBranchesDropDown: boolean = false;

  constructor(
    injector: Injector,
    private dialogService: DialogService,
    private fundingRequestService: FundingRequestService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.UPDATE-FUND-SEGMENTATION.MESSAGES.';
  }

  async ngOnInit() {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.getAllServiceQuery();
    await this.getScreenPermissionOnStart();
  }

  override getAppLanguage(): void {
    this.currentLanguage = this.getFusionHelper().getActiveLanguage(
      LocalStorageKeys.APP_LANG
    );
    this.getTranslation()
      .onLangChange.pipe(untilDestroyed(this))
      .subscribe((lang) => {
        this.currentLanguage = lang?.lang;
      });
  }

  getAllServiceQuery() {
    this.fundingRequestService
      .getAllPersonalServiceQuery()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.tableData = data.result;
      });
  }

  showServiceQueryModal(data) {
    const ref = this.dialogService.open(AddEditUpdateFundSegmentationComponent, {
      modal: true,
      rtl: this.userSession.langCode == 'AR' ? true : false,
      showHeader: false,
      closeOnEscape: true,
      closable: true,
      width: '75vw',
      data: {
        data: data,
      },
    });

    ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
      if (data.cancel && !data.confirm) {
      }

      if (!data.cancel && data.confirm) {
        this.getAllServiceQuery();
        this.searchForm.reset({});
      }
    });
  }
}
