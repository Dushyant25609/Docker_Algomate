import { Request } from 'express';
import { Strategy as PassportStrategy } from 'passport';

declare module 'passport-github2' {
  export interface StrategyOptionsWithRequest {
    clientID: string;
    clientSecret: string;
    callbackURL: string;
    passReqToCallback?: true;
    scope?: string[];
    proxy?: boolean;
    state?: boolean;
    userAgent?: string;
    customHeaders?: { [key: string]: any };
  }

  export interface StrategyOptions {
    clientID: string;
    clientSecret: string;
    callbackURL: string;
    passReqToCallback?: false;
    scope?: string[];
    proxy?: boolean;
    state?: boolean;
    userAgent?: string;
    customHeaders?: { [key: string]: any };
  }

  export interface Profile {
    provider: 'github';
    id: string;
    username: string;
    displayName: string;
    profileUrl: string;
    emails?: Array<{
      value: string;
      primary?: boolean;
      verified?: boolean;
    }>;
    photos?: Array<{
      value: string;
    }>;
    _raw: string;
    _json: any;
  }

  export interface VerifyFunctionWithRequest {
    (
      req: Request,
      accessToken: string,
      refreshToken: string,
      profile: Profile,
      done: (error: any, user?: any, info?: any) => void
    ): void;
  }

  export interface VerifyFunction {
    (
      accessToken: string,
      refreshToken: string,
      profile: Profile,
      done: (error: any, user?: any, info?: any) => void
    ): void;
  }

  export class Strategy extends PassportStrategy {
    constructor(
      options: StrategyOptionsWithRequest,
      verify: VerifyFunctionWithRequest
    );
    constructor(options: StrategyOptions, verify: VerifyFunction);
  }
}
