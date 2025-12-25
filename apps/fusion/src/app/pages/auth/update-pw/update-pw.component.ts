import { Component, Injector, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UpdatePwService } from '@microSharedLib/services/update-pw.service';
import { UpdatePwModel } from '@microSharedLib/core/models/interfaace/Entity/updatePw.interface';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AuthService } from '@microSharedLib/services/auth.service';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';

@Component({
    selector: 'micro-finance-update-pw',
    templateUrl: './update-pw.component.html',
    styleUrls: ['./update-pw.component.scss'],
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class UpdatePwComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  updatePwForm!: FormGroup;
  usersList = [];

  constructor(
    injector: Injector,
    private updatePwService: UpdatePwService,
    private auth: AuthService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.UPDATEPASSWORD-PAGE.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.createUpdatePwForm();
    this.getAllUsersList();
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

  getAllUsersList() {
    const brCode = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.updatePwService
      .getAllUsers(brCode.brCode)
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        this.usersList = data.result;
      });
  }
  createUpdatePwForm() {
    this.updatePwForm = this.getFormBuilder.group({
      userCode: ['', [Validators.required]],
      updatePassword: ['', [Validators.required, CustomValidation.startWithSpace, CustomValidation.isPassword]],
      confirmPassword: ['', [Validators.required, CustomValidation.startWithSpace, CustomValidation.isPassword]],
    });
  }

  changePw() {
    const password = this.updatePwForm.get('updatePassword');
    const confirmPassword = this.updatePwForm.get('confirmPassword');
  
  
    // Ensure both fields have values before running the validation
    if (!password.value || !confirmPassword.value) {
      confirmPassword.setErrors({required:true}, { emitEvent: true }); // Clear error if one field is empty
      return;
    }
  
    if (password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ notMatchPass: true }, { emitEvent: true });
    } else {
      if (confirmPassword.hasError('notMatchPass')) {
        confirmPassword.setErrors(null, { emitEvent: true }); // Clear error when passwords match
      }
    }
  }
  

  save() {
    if (this.updatePwForm.invalid) {
      this.updatePwForm.markAllAsTouched();
      this.getAlertToaster().showToastWarn('', 'Pleae fill required fields');
    } else {
      const updatePwData: UpdatePwModel = this.updatePwForm.getRawValue();
      this.updatePwService
        .updatePassword(updatePwData.userCode, updatePwData.updatePassword)
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          if (data?.status == 'SUCCESS') {
            this.updatePwForm.reset();
          }
        });
    }
  }
}
