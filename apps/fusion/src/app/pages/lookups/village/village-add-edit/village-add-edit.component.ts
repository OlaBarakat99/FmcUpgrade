import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'micro-finance-village-add-edit',
    templateUrl: './village-add-edit.component.html',
    styleUrls: ['./village-add-edit.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class VillageAddEditComponent extends FusionBase implements OnInit {
  currentLanguage = '';
  isEditMode: 'INSERT' | 'UPDATE' | "VIEW" = 'INSERT';
  villageForm!: FormGroup;
  villageObject: any = {};
  regionList: any = [];
  countryList: any = [];
  stateList: any = [];
  cityList: any = [];

  constructor(
    injector: Injector,
    private lookupService: ApplicationLookupsService,
    private dialogRef: DynamicDialogRef,
    private dialogConfig: DynamicDialogConfig
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.VILLAGE-ADD-EDIT-PAGE.MESSAGES.';
  }

  ngOnInit(): void {
    this.getAppLanguage();
    this.createVillageForm();
    this.getAllRegions();
    if (this.dialogConfig.data) {
      if (this.dialogConfig.data.isEditMode === 'INSERT') {
        this.isEditMode = this.dialogConfig.data.isEditMode;
      } else {
        if(this.dialogConfig.data.isEditMode === 'VIEW'){
          this.villageForm.disable({ emitEvent: true });
        }
        this.isEditMode = this.dialogConfig.data.isEditMode;
        this.villageObject = this.dialogConfig.data.data;
        let data = this.dialogConfig.data.data;
        this.getAllCountry(data.regionId);
        this.lookupService
          .getAllState(data.regionId, data.countryId)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.stateList = data.result;
          });
        this.lookupService
          .getAllCity(data.regionId, data.countryId, data.stateId)
          .pipe(untilDestroyed(this))
          .subscribe((data) => {
            this.cityList = data.result;
          });
        this.populateVillage(this.dialogConfig.data.data);
      }
    }
  }

  closeDialog() {
    this.dialogRef.close({ cancel: true, confirm: false });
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

  createVillageForm() {
    this.villageForm = this.getFormBuilder.group({
      villageId: [null],
      nameAr: [
        '',
        [
          Validators.required,
          CustomValidation.startWithSpace,
          CustomValidation.isArabicOnly,
        ],
      ],
      nameEn: [
        '',
        [
          Validators.required,
          CustomValidation.startWithSpace,
          CustomValidation.isEnglishOnly,
        ],
      ],
      regionId: ['', [Validators.required]],
      countryId: new FormControl({ value: '', disabled: true }, [Validators.required]),
      stateId: new FormControl({ value: '', disabled: true }, [Validators.required]),
      cityId: new FormControl({ value: '', disabled: true }, [Validators.required]),
      seq: [0],
    });
  }

  getAllRegions() {
    this.lookupService
      .getAllRegions()
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.regionList = data.result;
      });
  }

  getAllCountry(regionCode: number = 1) {
    this.lookupService
      .getAllCountry(regionCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.countryList = data.result;
      });
  }

  onRegionChange(e: any) {
    this.villageForm.get('countryId')?.enable();
    this.getAllCountry(e.value);
  }

  onCountryChange(e: any) {
    this.villageForm.get('stateId')?.enable();
    this.lookupService
      .getAllState(
        this.villageForm.get('regionId')?.value,
        this.villageForm.get('countryId')?.value
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.stateList = data.result;
      });
  }

  onStateChange(e: any) {
    this.villageForm.get('cityId')?.enable();
    this.lookupService
      .getAllCity(
        this.villageForm.get('regionId')?.value,
        this.villageForm.get('countryId')?.value,
        this.villageForm.get('stateId')?.value
      )
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.cityList = data.result;
      });
  }

  saveVillage() {
    if (this.villageForm.invalid) {
      this.villageForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
    } else {
      const formData = this.villageForm.getRawValue();

      this.lookupService
        .createVillage(formData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.dialogRef.close({ cancel: false, confirm: true });
        });
    }
  }

  updateVillage() {
    if (this.villageForm.invalid) {
      this.villageForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Please fill required fields');
    } else {
      const formData = this.villageForm.getRawValue();
      this.lookupService
        .updateVillage(formData)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          this.dialogRef.close({ cancel: false, confirm: true });
        });
    }
  }

  populateVillage(data: any) {
    this.villageForm.get('villageId')?.setValue(data.villageId);
    this.villageForm.get('nameAr')?.setValue(data.nameAr);
    this.villageForm.get('nameEn')?.setValue(data.nameEn);
    this.villageForm.get('regionId')?.setValue(data.regionId);
    this.villageForm.get('countryId')?.setValue(data.countryId);
    this.villageForm.get('stateId')?.setValue(data.stateId);
    this.villageForm.get('cityId')?.setValue(data.cityId);
    // enable items
    this.villageForm.get('regionId')?.enable();
    this.villageForm.get('countryId')?.enable();
    this.villageForm.get('stateId')?.enable();
    this.villageForm.get('cityId')?.enable();
    this.villageForm.get('seq')?.setValue(data.seq);
  }

  resetForm() {
    this.villageForm.reset();
  }
}
