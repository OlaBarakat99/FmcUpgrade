import { Component, Injector, Input, OnInit } from '@angular/core';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { CustomerQueryService } from './customer-info.service';
import {
  AddressInformation,
  ContactInformation,
  CreditInformation,
  CreditStatusInformation,
  CustomerInformation,
  GrantCreditInformation,
  GuaranteesInformation,
  IScoreInformation,
  IdAddressInformation,
  WorkplaceInformation,
  customerQueryModel,
} from './customerQuery.interface';

@Component({
    selector: 'micro-finance-customer-info-query',
    templateUrl: './customer-info.component.html',
    styleUrls: ['./customer-info.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class CustomerInfoComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  userSession!: LoginResponseModel;
  activeIndex = 0;

  customerQueryObj: customerQueryModel = new customerQueryModel();
  @Input() idno: string;

  constructor(injector: Injector, private customerQuery: CustomerQueryService) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.CUSTOMER-INFO-VIEW-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    if (this.idno) {
      this.customerQuery
        .customerQuery(this.idno)
        .pipe(untilDestroyed(this))
        .subscribe((res) => {
          const result = res.result[0];
          this.createPageTabs(result);
        });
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

  createPageTabs(result): void {
    this.getInformationQueryData(
      result,
      [
        { type: CustomerInformation, key: 'customerInformation' },
        { type: IdAddressInformation, key: 'idAddressInformation' },
        { type: AddressInformation, key: 'addressInformation' },
        { type: ContactInformation, key: 'contactInformation' },
      ],
      'CustomerInformationQuery'
    );
    this.getInformationQueryData(
      result,
      [
        { type: CreditInformation, key: 'creditInformation' },
        { type: GrantCreditInformation, key: 'grantCreditInformation' },
        { type: IScoreInformation, key: 'iScoreInformation' },
      ],
      'creditInformationQuery'
    );
    this.getInformationQueryData(
      result,
      [
        { type: CreditStatusInformation, key: 'creditStatusInformation' },
        { type: GuaranteesInformation, key: 'guaranteesInformation' },
      ],
      'creditStatusInformationQuery'
    );
    this.getInformationQueryData(
      result,
      [{ type: WorkplaceInformation, key: 'workplaceInformation' }],
      'workplaceInformationQuery'
    );
  }

  getInformationQueryData(result, objTypes, queryObjKey): void {
    const query = {};
    objTypes.forEach(({ type, key }) => {
      const obj = new type();
      this.getObjData(obj, result);
      query[key] = obj;
    });
    if (query) this.customerQueryObj[queryObjKey] = query;
  }

  private getObjData(obj, data): any {
    const objKeys = Object.keys(obj);
    objKeys.forEach((key) => {
      if (data.hasOwnProperty(key)) {
        obj[key] = data[key];
      }
    });
    return obj;
  }
}
