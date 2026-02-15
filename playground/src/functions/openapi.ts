import {
  app,
  type HttpRequest,
  type HttpResponseInit,
  type InvocationContext,
} from "@azure/functions";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/shared";
import { ZodToJsonSchemaConverter } from "@orpc/zod";
import { OpenAPIHandler } from "@tomkiljo/orpc-azure-functions";
import { router } from "../router";

const handler = new OpenAPIHandler(router, {
  plugins: [
    new OpenAPIReferencePlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
      specGenerateOptions: {
        info: {
          title: "oRPC Azure Functions API",
          version: "1.0.0",
        },
        servers: [{ url: "/api/openapi", description: "Local server" }],
      },
      docsPath: "/",
      specPath: "/spec.json",
    }),
  ],
  adapterInterceptors: [
    onError((error, { invocationContext }) => {
      invocationContext.error("Error in handler:", error);
    }),
  ],
});

async function openapiHandler(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  const result = await handler.handle(request, context, {
    prefix: "/api/openapi",
  });

  if (!result.matched) {
    return { status: 404, body: "Not Found" };
  }

  return result.response;
}

app.http("openapi", {
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  authLevel: "anonymous",
  route: "openapi/{*path}",
  handler: openapiHandler,
});
