import { Context, Router } from "@orpc/server";
import { StrictGetMethodPlugin } from "@orpc/server/plugins";
import {
  StandardRPCHandler,
  StandardRPCHandlerOptions,
} from "@orpc/server/standard";
import { AzureFunctionsHandler, AzureFunctionsHandlerOptions } from "./handler";

export interface RPCHandlerOptions<T extends Context>
  extends
    AzureFunctionsHandlerOptions<T>,
    Omit<StandardRPCHandlerOptions<T>, "plugins"> {
  strictGetMethodPluginEnabled?: boolean;
}

export class RPCHandler<T extends Context> extends AzureFunctionsHandler<T> {
  constructor(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    router: Router<any, T>,
    options: NoInfer<RPCHandlerOptions<T>> = {} as RPCHandlerOptions<T>,
  ) {
    if (options.strictGetMethodPluginEnabled ?? true) {
      options.plugins ??= [];
      options.plugins.push(new StrictGetMethodPlugin());
    }
    super(new StandardRPCHandler(router, options), options);
  }
}
