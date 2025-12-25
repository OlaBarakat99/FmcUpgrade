import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { LocalStorageKeys } from '@fusionCore/models/enum/LocalStorageKeys.enum';
import { FusionBase } from '@microSharedLib/core/models/classes/FusionBase';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { LayoutService } from '../../../layout/service/app.layout.service';
import { AuthService } from '@microSharedLib/services/auth.service';
import { ApplicationLookupsService } from '@microSharedLib/services/application-lookups.service';
import {
  LoginModel,
  LoginResponseModel,
} from '@microSharedLib/core/models/interfaace/AppAuthEntity.interface';
import { ApplicationSettingsService } from '@microSharedLib/services/application-settings.service';
import { DialogService } from 'primeng/dynamicdialog';
import { LoginOtpVerifyComponent } from '../login-otp-verify/login-otp-verify.component';
import { SettingModel } from '@microSharedLib/core/models/interfaace/SettingModel.interface';
import { CustomValidation } from '@microSharedLib/shared/validator/CustomValidation';
import { first } from 'rxjs';
@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    styles: [
        `
      :host ::ng-deep .p-password input {
        width: 100%;
        padding: 1rem;
      }

      :host ::ng-deep .pi-eye {
        transform: scale(1.6);
        margin-right: 1rem;
        color: var(--primary-color) !important;
      }

      :host ::ng-deep .pi-eye-slash {
        transform: scale(1.6);
        margin-right: 1rem;
        color: var(--primary-color) !important;
      }
    `,
    ],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
@UntilDestroy({ checkProperties: true })
export class LoginComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  loginForm!: FormGroup;
  is2FaEnabled: boolean = false;
  isLoginDone: boolean = false;
  isRoleStep: boolean = false;
  selectedRoles: string = '';
  availableRolesList: any[] = [];
  /**@property current logged user mac ip */
  userMacIp: string = '';
  settingData!: SettingModel;
  otpCode: any = null;
  constructor(
    injector: Injector,
    public layoutService: LayoutService,
    private authService: AuthService,
    private settingConfig: ApplicationSettingsService,
    private lookupService: ApplicationLookupsService,
    private dialogService: DialogService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.LOGIN.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.createLoginForm();
    this.isLoggedCheck();
    this.settingData = await ApplicationSettingsService.getSettingsModel;
  }
  isLoggedCheck() {
    this.authService
      .isUserLoggedIn()
      .pipe(first(), untilDestroyed(this))
      .subscribe((res) => {
        if (!res) return;
        this.getRouter().navigate(['/auth/roles']);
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

  async getMacIp() {
    try {
      this.userMacIp = (await this.authService.getMacIp()).data;
      this.loginForm.get('macIp')?.setValue(this.userMacIp);
    } catch (error) {
      this.getAlertToaster().showToastError(
        'Please check the server connection',
        'You cannot login without providing mac ip'
      );
      this.userMacIp = '';
    }
  }

  createLoginForm() {
    this.loginForm = this.getFormBuilder.group({
      userId: ['', [Validators.required, CustomValidation.haveSpaces]],
      password: ['', [Validators.required]],
      macIp: [''],
      rememberMe: [false],
    });
  }
  /** start login */
  doLoginAction() {
    let trans = Object.values(
      this.getTranslation().instant([`${this.messageTranslationPrefix}`])
    ) as string[];
    const loginData: LoginModel = this.loginForm.getRawValue();
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
    } else {
      this.authService
        .login({
          userId: loginData.userId,
          password: loginData.password,
          macIp: loginData.macIp,
        })
        .pipe(untilDestroyed(this))
        .subscribe((data) => {
          const loginRes: any = data.result;
          if (loginRes) {
            this.availableRolesList = loginRes.availableRoleAndScreens;
            this.getLocalStorage().setSessionStorage(
              LocalStorageKeys.APP_TOKEN_SESSION,
              loginRes
            );
            this.getLocalStorage().setSessionStorage(
              LocalStorageKeys.APP_IS_LOGGED,
              true
            );
            this.getAlertToaster().showToastSuccess(
              '',
              this.Locz(`${this.messageTranslationPrefix}SUCCESS-SIGNIN-MSG`)
            );

            if ((this.settingData.enablePwVerifyCode as string) === 'true') {
              this.isLoginDone = true;
              this.isRoleStep = false;
              const ref = this.dialogService.open(LoginOtpVerifyComponent, {
                width: '50vw',
                modal: true,
                rtl: true,
                showHeader: false,
                closable: false,
                closeOnEscape: false,
                data: { userEmail: loginRes.maskEmail },
              });

              ref.onClose.pipe(untilDestroyed(this)).subscribe((data) => {
                if (data.cancel && !data.verify) {
                  this.isLoginDone = false;
                  return;
                }
                if (!data.cancel && data.verify) {
                  this.isLoginDone = true;
                  this.isRoleStep = true;
                  this.onVerifyAuth(data.code);
                }
              });
            } else {
              this.isLoginDone = true;
              this.isRoleStep = true;
              this.getRouter().navigate(['/auth/roles']);
            }
          }
        });
    }
  }
  onVerifyAuth(otpCode: any) {
    this.authService
      .verify({
        userId: this.loginForm.get('userId').value,
        password: this.loginForm.get('password').value,
        code: otpCode,
      })
      .pipe(untilDestroyed(this))
      .subscribe((data) => {
        if (data.result) {
          this.getAlertToaster().showToastSuccess('', 'Verified Success');
          this.getLocalStorage().setSessionStorage(
            LocalStorageKeys.APP_TOKEN_SESSION,
            data.result
          );
          this.getLocalStorage().setSessionStorage(LocalStorageKeys.APP_IS_LOGGED, true);
          this.availableRolesList = data.result.availableRoleAndScreens;
        }
      });
  }
}
