import { Handler } from 'express';

declare module 'morgan' {
  interface FormatFn {
    (tokens: TokenIndexer, req: Request, res: Response): string;
  }

  interface TokenCallbackFn {
    (req: Request, res: Response, param?: string): string;
  }

  interface TokenIndexer {
    [tokenName: string]: TokenCallbackFn;
  }

  type FormatLine = string | FormatFn;

  interface Options {
    immediate?: boolean;
    skip?: (req: Request, res: Response) => boolean;
    stream?: { write: (str: string) => void };
  }

  function morgan(format: FormatLine, options?: Options): Handler;
  function morgan(format: FormatLine, options?: Options): Handler;

  function token(name: string, callback: TokenCallbackFn): morgan;

  namespace morgan {
    function compile(format: FormatLine): FormatFn;
    function format(name: string, fmt: FormatLine): morgan;
  }

  export = morgan;
}
