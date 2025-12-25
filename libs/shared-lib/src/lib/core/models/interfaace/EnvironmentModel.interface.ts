/** @description if user wants to share env data between other apps or library he can use this interface in provider */
export interface EnvironmentModel {
  appName: string;
  port: number;
  baseUrl: string;
}
