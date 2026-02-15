import {
  StandardOpenAPIHandler,
  StandardOpenAPIHandlerOptions,
} from "@orpc/openapi/standard";
import { Context, Router } from "@orpc/server";
import { AzureFunctionsHandler, AzureFunctionsHandlerOptions } from "./handler";

export interface OpenAPIHandlerOptions<T extends Context>
  extends
    AzureFunctionsHandlerOptions<T>,
    Omit<StandardOpenAPIHandlerOptions<T>, "plugins"> {}

export class OpenAPIHandler<
  T extends Context,
> extends AzureFunctionsHandler<T> {
  constructor(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    router: Router<any, T>,
    options: NoInfer<OpenAPIHandlerOptions<T>> = {} as OpenAPIHandlerOptions<T>,
  ) {
    super(new StandardOpenAPIHandler(router, options), options);
  }
}
