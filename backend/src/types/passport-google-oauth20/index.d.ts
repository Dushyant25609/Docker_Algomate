import { Request } from 'express';
import { Strategy as PassportStrategy } from 'passport';

declare module 'passport-google-oauth20' {
  export interface StrategyOptionsWithRequest {
    clientID: string;
    clientSecret: string;
    callbackURL: string;
    passReqToCallback?: true;
    scope?: string[];
    proxy?: boolean;
    state?: boolean;
    pkce?: boolean;
    response_type?: string;
  }

  export interface StrategyOptions {
    clientID: string;
    clientSecret: string;
    callbackURL: string;
    passReqToCallback?: false;
    scope?: string[];
    proxy?: boolean;
    state?: boolean;
    pkce?: boolean;
    response_type?: string;
  }

  export interface Profile {
    provider: 'google';
    id: string;
    displayName: string;
    name?: {
      familyName: string;
      givenName: string;
      middleName?: string;
    };
    emails?: Array<{
      value: string;
      type?: string;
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
