export interface IDataTestIdProp {
  dataTestid?: string;
}

export interface IAuthorizationFigureProps extends IDataTestIdProp {
  logoSrc?: string;
  variant: 'session' | 'login';
}
