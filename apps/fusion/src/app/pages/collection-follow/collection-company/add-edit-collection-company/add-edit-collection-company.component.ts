import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, UntypedFormArray, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { LoginResponseModel } from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { CollectionService } from '@microSharedLib/services/collection.service';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { lastValueFrom } from 'rxjs';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-add-edit-collection-company',
    templateUrl: './add-edit-collection-company.component.html',
    styleUrls: ['./add-edit-collection-company.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class AddEditCollectionCompanyComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  isEditMode: 'INSERT' | 'UPDATE' | 'VIEW' = 'INSERT';
  editObject: any = {};
  collectionCompanyForm!: FormGroup;
  userSession!: LoginResponseModel;
  activeFlagList: any;
  daysLateList: any;

  constructor(
    injector: Injector,
    private collectionService: CollectionService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.COLLECTION-COMPANY-PAGE.MESSAGES.';
  }

  ngOnInit() {
    this.getAllLookups();
    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.getAppLanguage();
    this.createCollectionCompanyForm();
    this.getParamsOnStart();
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
          let collectionCompanyData = (
            await lastValueFrom(
              this.collectionService.getOneCollectionCompany(data['id'])
            )
          )?.result;
          this.populateBasicData(collectionCompanyData);
          if (data['mode']) {
            this.isEditMode = 'VIEW';
            this.collectionCompanyForm.disable({ emitEvent: true });
          } else {
            this.isEditMode = 'UPDATE';
          }
        } else {
          this.isEditMode = 'INSERT';
        }
      });
  }

  populateBasicData(collectionCompanyData: any) {
    if (collectionCompanyData) {
      this.collectionCompanyForm.patchValue(collectionCompanyData);

      this.getLayersArray().clear();
      collectionCompanyData.layers.forEach((data: any) => {
        this.getLayersArray().push(
          this.getFormBuilder.group({
            lateSer: [data.lateSer],
            rate: [data.rate],
            amount: [data.amount],
          })
        );
      });
    }
  }

  getAllLookups() {
    this.lookupService.getYesOrNoLookup().subscribe((data) => {
      this.activeFlagList = data.result;
    });

    this.collectionService.getCollectionDataByCatId('DAYS_LATE').subscribe((data) => {
      this.daysLateList = data.result;
    });
  }

  createCollectionCompanyForm() {
    this.collectionCompanyForm = this.getFormBuilder.group({
      companyCode: [{ value: null, disabled: true }, [Validators.required]],
      nameAr: [null, [Validators.required, CustomValidation.isArabicOnly]],
      nameEn: [null, [Validators.required, CustomValidation.isEnglishOnly]],
      activeFlag: [null, [Validators.required]],
      phone1: [null, [Validators.required, CustomValidation.startWith01Validator]],
      phone2: [null, [Validators.required, CustomValidation.startWith01Validator]],
      email: [null, [Validators.required, CustomValidation.isEmail]],
      contactName: [null, [Validators.required]],
      contactPhone: [null, [Validators.required, CustomValidation.startWith01Validator]],
      contactEmail: [null, [Validators.required, CustomValidation.isEmail]],
      layers: this.getFormBuilder.array([
        this.getFormBuilder.group({
          lateSer: [null, [Validators.required]],
          rate: [null],
          amount: [null],
        }),
      ]),
    });
  }

  closeDialog() {
    this.getRouter().navigate(['/collection/collection-company']);
  }

  layersArrayItem(data?: any) {
    if (data) {
      return this.getFormBuilder.group({
        lateSer: [data.lateSer],
        rate: [data.rate],
        amount: [data.amount],
      });
    } else {
      return this.getFormBuilder.group({
        lateSer: [null, [Validators.required]],
        rate: [null],
        amount: [null],
      });
    }
  }

  getLayersArray() {
    return this.collectionCompanyForm.get('layers') as UntypedFormArray;
  }

  addLayersArrayItem() {
    this.getLayersArray().push(this.layersArrayItem());
  }

  removeLayersArrayItem(idx: number) {
    this.getLayersArray().removeAt(idx);
  }

  clearLayersArrayItem() {
    this.getLayersArray().removeAt(0);
    this.getLayersArray().push(this.layersArrayItem());
  }

  changeRateAmount(id, i) {
    let rate = this.getLayersArray().at(i).get('rate');
    let amount = this.getLayersArray().at(i).get('amount');
    if (id == 'rate') amount.setValue(null);
    if (id == 'amount') rate.setValue(null);
  }

  save() {
    if (this.collectionCompanyForm.invalid) {
      this.collectionCompanyForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae Fill Required Fields');
    } else {
      const collectionCompanyData = this.collectionCompanyForm.getRawValue();
      this.collectionService
        .createCollectionCompany(collectionCompanyData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess(
            '',
            'New Collection Company Created Successfully'
          );
          this.closeDialog();
        });
    }
  }

  update() {
    if (this.collectionCompanyForm.invalid) {
      this.collectionCompanyForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const collectionCompanyData = this.collectionCompanyForm.getRawValue();
      this.collectionService
        .updateCollectionCompany(collectionCompanyData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.getAlertToaster().showToastSuccess(
            '',
            'Collection Company Updated Successfully'
          );
          this.closeDialog();
        });
    }
  }
}
