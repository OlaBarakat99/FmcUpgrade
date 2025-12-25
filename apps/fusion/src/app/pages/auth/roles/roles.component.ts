import { Component, Injector, Input, OnInit, ViewEncapsulation } from '@angular/core';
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
    selector: 'app-roles',
    templateUrl: './roles.component.html',
    styleUrls: ['./roles.component.scss'],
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
export class RolesComponent extends FusionBase implements OnInit {
  currentLanguage: string = '';
  selectedRoles: string | undefined;
  availableRolesList: [] = [];
  userSession!: LoginResponseModel;
  constructor(
    injector: Injector,
    public layoutService: LayoutService,
    private authService: AuthService,
    private lookupService: ApplicationLookupsService
  ) {
    super(injector);
    this.messageTranslationPrefix = 'PAGES.LOGIN.MESSAGES.';
  }

  async ngOnInit() {
    this.getAppLanguage();
    this.isLoggedCheck();

    this.userSession = this.localStorageService.getSessionStorage(
      LocalStorageKeys.APP_TOKEN_SESSION as string
    );
    this.availableRolesList = this.userSession.availableRoleAndScreens;
  }
  isLoggedCheck() {
    this.authService
      .isUserLoggedIn()
      .pipe(first(), untilDestroyed(this))
      .subscribe((res) => {
        if (!res) return;
        this.authService
          .getSelectedRole()
          .pipe(untilDestroyed(this))
          .subscribe((role) => {
            const selectedRole = role;
            if (selectedRole) {
              this.getRouter().navigate(['/dashboard']);
            } else {
              return;
            }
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
  async onRolesChanges(e: any) {
    const role = e.value;
    console.log(role);
    if (!role) {
      console.error('Role value is undefined or invalid.');
      return;
    }

    try {
      const response = await this.lookupService.getTreeOfPages(role);
      this.localStorageService.setSessionStorage(
        LocalStorageKeys.APP_USER_SELECTED_ROLE,
        role
      );
      this.authService.setSelectedRole(role);
      // Fetch Tree
      const roleData: any = this.availableRolesList!.find(
        (res: any) => res.roleId === role
      );
      if (!roleData || !roleData.treeResponse) {
        throw new Error('Tree response not found for the selected role.');
      }
      const treeData = roleData.treeResponse;

      this.getMenuService.setModuleScreenPermission(treeData);

      const moduleSubmoduleList = treeData.modulesSubmodule || [];
      const screensList = treeData.screens || [];
      this.getpermissionService().addPermission([...moduleSubmoduleList, ...screensList]);

      this.lookupService.setTreeMenudata(treeData);
      this.localStorageService.setSessionStorage(LocalStorageKeys.APP_TREE, treeData);

      // Navigate to home or dashboard and reload
      this.getRouter()
        .navigate(['/dashboard'])
        .then(() => {
          window.location.reload();
        });
    } catch (error) {
      console.error('An error occurred during role change:', error.message);
      // Optionally display an error notification to the user
    }
  }
}
