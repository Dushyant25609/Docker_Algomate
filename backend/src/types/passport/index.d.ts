import { Request, Response, NextFunction } from 'express';

declare module 'passport' {
  interface Authenticator<
    InitializeRet = any,
    AuthenticateRet = any,
    AuthorizeRet = any,
  > {
    initialize(options?: any): InitializeRet;
    authenticate(strategy: string | string[], options?: any): AuthenticateRet;
    authorize(strategy: string | string[], options?: any): AuthorizeRet;
    session(options?: any): AuthenticateRet;
    use(strategy: Strategy): this;
    use(name: string, strategy: Strategy): this;
    unuse(name: string): this;
    framework<InitializeRet, AuthenticateRet, AuthorizeRet>(
      fw: Framework
    ): Authenticator<InitializeRet, AuthenticateRet, AuthorizeRet>;
    serializeUser<TUser = any, TID = any>(
      fn: (user: TUser, done: (err: any, id?: TID) => void) => void
    ): void;
    deserializeUser<TUser = any, TID = any>(
      fn: (id: TID, done: (err: any, user?: TUser) => void) => void
    ): void;
    transformAuthInfo(
      fn: (info: any, done: (err: any, info: any) => void) => void
    ): void;
  }

  interface Strategy {
    name?: string;
    authenticate(this: Strategy, req: Request, options?: any): any;
  }

  interface Framework {
    initialize(passport: Authenticator, options?: any): any;
    authenticate(
      passport: Authenticator,
      name: string,
      options?: any,
      callback?: (...args: any[]) => any
    ): any;
    authorize?(
      passport: Authenticator,
      name: string,
      options?: any,
      callback?: (...args: any[]) => any
    ): any;
  }

  interface PassportStatic extends Authenticator {
    Authenticator: { new (): Authenticator };
    Strategy: { new (): Strategy };
    session: { new (): Strategy };
  }

  const passport: PassportStatic;
  export = passport;
}

declare global {
  namespace Express {
    interface User {}

    interface Request {
      authInfo?: any;
      user?: User;

      login(user: any, done: (err: any) => void): void;
      login(user: any, options: any, done: (err: any) => void): void;
      logIn(user: any, done: (err: any) => void): void;
      logIn(user: any, options: any, done: (err: any) => void): void;

      logout(
        options: { keepSessionInfo?: boolean },
        done: (err: any) => void
      ): void;
      logout(done: (err: any) => void): void;
      logOut(
        options: { keepSessionInfo?: boolean },
        done: (err: any) => void
      ): void;
      logOut(done: (err: any) => void): void;

      isAuthenticated(): boolean;
      isUnauthenticated(): boolean;
    }
  }

  declare module 'passport' {
    interface Authenticator<
      InitializeRet = any,
      AuthenticateRet = any,
      AuthorizeRet = any,
    > {
      initialize(options?: any): InitializeRet;
      authenticate(strategy: string | string[], options?: any): AuthenticateRet;
      authorize(strategy: string | string[], options?: any): AuthorizeRet;
      session(options?: any): AuthenticateRet;
      use(strategy: Strategy): this;
      use(name: string, strategy: Strategy): this;
      unuse(name: string): this;
      framework<InitializeRet, AuthenticateRet, AuthorizeRet>(
        fw: Framework
      ): Authenticator<InitializeRet, AuthenticateRet, AuthorizeRet>;
      serializeUser<TUser = any, TID = any>(
        fn: (user: TUser, done: (err: any, id?: TID) => void) => void
      ): void;
      deserializeUser<TUser = any, TID = any>(
        fn: (id: TID, done: (err: any, user?: TUser) => void) => void
      ): void;
      transformAuthInfo(
        fn: (info: any, done: (err: any, info: any) => void) => void
      ): void;
    }

    interface Strategy {
      name?: string;
      authenticate(this: Strategy, req: Request, options?: any): any;
    }

    interface Framework {
      initialize(passport: Authenticator, options?: any): any;
      authenticate(
        passport: Authenticator,
        name: string,
        options?: any,
        callback?: (...args: any[]) => any
      ): any;
      authorize?(
        passport: Authenticator,
        name: string,
        options?: any,
        callback?: (...args: any[]) => any
      ): any;
    }

    interface PassportStatic extends Authenticator {
      Authenticator: { new (): Authenticator };
      Strategy: { new (): Strategy };
      session: { new (): Strategy };
    }

    const passport: PassportStatic;
    export = passport;
  }
}

declare global {
  namespace Express {
    interface User {}

    interface Request {
      authInfo?: any;
      user?: User;

      // These declarations are merged into express's Request type
      login(user: any, done: (err: any) => void): void;
      login(user: any, options: any, done: (err: any) => void): void;
      logIn(user: any, done: (err: any) => void): void;
      logIn(user: any, options: any, done: (err: any) => void): void;

      logout(
        options: { keepSessionInfo?: boolean },
        done: (err: any) => void
      ): void;
      logout(done: (err: any) => void): void;
      logOut(
        options: { keepSessionInfo?: boolean },
        done: (err: any) => void
      ): void;
      logOut(done: (err: any) => void): void;

      isAuthenticated(): boolean;
      isUnauthenticated(): boolean;
    }
  }
}
