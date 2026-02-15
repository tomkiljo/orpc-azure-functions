import type {
  HttpRequest,
  HttpResponseInit,
  InvocationContext,
} from "@azure/functions";
import type { Context } from "@orpc/server";
import type {
  StandardHandleOptions,
  StandardHandler,
  StandardHandlerPlugin,
} from "@orpc/server/standard";
import {
  CompositeStandardHandlerPlugin,
  type FriendlyStandardHandleOptions,
  resolveFriendlyStandardHandleOptions,
} from "@orpc/server/standard";
import type { Interceptor, MaybeOptionalOptions } from "@orpc/shared";
import { intercept, resolveMaybeOptionalOptions, toArray } from "@orpc/shared";
import { toStandardLazyRequest } from "./request";
import { toHttpResponseInit, type ToHttpResponseInitOptions } from "./response";

export interface AzureFunctionsHandlerPlugin<
  T extends Context,
> extends StandardHandlerPlugin<T> {
  initRuntimeAdapter?(options: AzureFunctionsHandlerOptions<T>): void;
}

class CompositeAzureFunctionsHandlerPlugin<
  T extends Context,
  TPlugin extends AzureFunctionsHandlerPlugin<T>,
> extends CompositeStandardHandlerPlugin<T, TPlugin> {
  initRuntimeAdapter(options: AzureFunctionsHandlerOptions<T>): void {
    for (const plugin of this.plugins) {
      plugin.initRuntimeAdapter?.(options);
    }
  }
}

export type AzureFunctionsHandleResult =
  | { matched: true; response: HttpResponseInit }
  | { matched: false; response: undefined };

export interface AzureFunctionsHandlerInterceptorOptions<
  T extends Context,
> extends StandardHandleOptions<T> {
  request: HttpRequest;
  invocationContext: InvocationContext;
  toHttpResponseInitOptions: ToHttpResponseInitOptions;
}

export interface AzureFunctionsHandlerOptions<
  T extends Context,
> extends ToHttpResponseInitOptions {
  adapterInterceptors?: Interceptor<
    AzureFunctionsHandlerInterceptorOptions<T>,
    Promise<AzureFunctionsHandleResult>
  >[];
  plugins?: AzureFunctionsHandlerPlugin<T>[];
}

export class AzureFunctionsHandler<T extends Context> {
  private readonly standardHandler: StandardHandler<T>;
  private readonly toHttpResponseInitOptions: ToHttpResponseInitOptions;
  private readonly adapterInterceptors: Interceptor<
    AzureFunctionsHandlerInterceptorOptions<T>,
    Promise<AzureFunctionsHandleResult>
  >[];

  constructor(
    standardHandler: StandardHandler<T>,
    options: NoInfer<AzureFunctionsHandlerOptions<T>> = {},
  ) {
    this.standardHandler = standardHandler;
    const plugin = new CompositeAzureFunctionsHandlerPlugin(options.plugins);
    plugin.initRuntimeAdapter(options);
    this.adapterInterceptors = toArray(options.adapterInterceptors);
    this.toHttpResponseInitOptions = options;
  }

  async handle(
    request: HttpRequest,
    invocationContext: InvocationContext,
    ...rest: MaybeOptionalOptions<FriendlyStandardHandleOptions<T>>
  ): Promise<AzureFunctionsHandleResult> {
    const resolvedOptions = resolveFriendlyStandardHandleOptions(
      resolveMaybeOptionalOptions(rest),
    );

    return intercept(
      this.adapterInterceptors,
      {
        ...resolvedOptions,
        request,
        invocationContext,
        toHttpResponseInitOptions: this.toHttpResponseInitOptions,
      } as AzureFunctionsHandlerInterceptorOptions<T>,
      async ({
        request: req,
        invocationContext: _invCtx,
        toHttpResponseInitOptions,
        ...options
      }): Promise<AzureFunctionsHandleResult> => {
        const standardRequest = toStandardLazyRequest(req);
        const result = await this.standardHandler.handle(
          standardRequest,
          options as StandardHandleOptions<T>,
        );

        if (!result.matched) {
          return { matched: false, response: undefined };
        }

        return {
          matched: true,
          response: toHttpResponseInit(
            result.response,
            toHttpResponseInitOptions,
          ),
        };
      },
    );
  }
}
