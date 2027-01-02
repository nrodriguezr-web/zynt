type Lost = { type: 'offline' | 'failed' };
type Closed = { type: 'cancelled' };
type GoogleResult = { type: 'googleOk'; name?: string; email?: string } | Closed | Lost;
type SendResult = { type: 'codeSent' } | Lost;
type CheckResult = { type: 'codeOk'; isNew?: boolean; name?: string } | { type: 'codeBad' } | Lost;
type PasswordResult = { type: 'passwordOk'; name?: string } | { type: 'passwordBad' } | Lost;
type SavePasswordResult = { type: 'passwordSaved' } | Lost;
type AddDeviceResult = { type: 'deviceAdded' } | Closed | Lost;
type DeviceResult = { type: 'deviceOk'; name?: string } | { type: 'deviceBad' } | Closed | Lost;

export type AuthResult = GoogleResult | SendResult | CheckResult | PasswordResult | SavePasswordResult | AddDeviceResult | DeviceResult;

/** The service that logs people in. Each product gives its own, so the login never knows who answers. */
export interface AuthPort {
  google(): Promise<GoogleResult>;
  sendCode(email: string): Promise<SendResult>;
  checkCode(email: string, code: string): Promise<CheckResult>;
  addDevice(): Promise<AddDeviceResult>;
  device(): Promise<DeviceResult>;
  /** Only for when passwords are on. */
  password?(email: string, password: string): Promise<PasswordResult>;
  savePassword?(password: string): Promise<SavePasswordResult>;
}

/** What a product turns on besides the code by email. Leave off what is still pretend before real people use it. */
export interface LoginSwitches {
  google: boolean;
  /** Face or fingerprint. */
  device: boolean;
}
