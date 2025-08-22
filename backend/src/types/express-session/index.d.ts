import { RequestHandler } from 'express';

declare module 'express-session' {
  interface SessionData {
    [key: string]: any;
  }

  interface Session {
    regenerate(callback: (err?: Error) => void): void;
    destroy(callback: (err?: Error) => void): void;
    reload(callback: (err?: Error) => void): void;
    save(callback: (err?: Error) => void): void;
    touch(): void;
    cookie: Cookie;
  }

  interface Cookie {
    maxAge: number | null;
    signed: boolean;
    expires: Date | null;
    httpOnly: boolean;
    path: string;
    domain: string | null;
    secure: boolean;
    sameSite: boolean | 'lax' | 'strict' | 'none' | undefined;
  }

  interface SessionOptions {
    name?: string;
    store?: any;
    cookie?: CookieOptions;
    genid?: (req: Express.Request) => string;
    rolling?: boolean;
    resave?: boolean;
    proxy?: boolean;
    saveUninitialized?: boolean;
    secret?: string | string[];
    unset?: 'destroy' | 'keep';
  }

  interface CookieOptions {
    maxAge?: number;
    signed?: boolean;
    expires?: Date;
    httpOnly?: boolean;
    path?: string;
    domain?: string;
    secure?: boolean;
    sameSite?: boolean | 'lax' | 'strict' | 'none';
  }

  interface Store {
    get(sid: string, callback: (err: any, session?: SessionData) => void): void;
    set(
      sid: string,
      session: SessionData,
      callback?: (err?: any) => void
    ): void;
    destroy(sid: string, callback?: (err?: any) => void): void;
    all(
      callback: (err: any, obj?: { [sid: string]: SessionData }) => void
    ): void;
    length(callback: (err: any, length?: number) => void): void;
    clear(callback?: (err?: any) => void): void;
    touch(
      sid: string,
      session: SessionData,
      callback?: (err?: any) => void
    ): void;
  }

  function session(options?: SessionOptions): RequestHandler;
  export = session;
}
