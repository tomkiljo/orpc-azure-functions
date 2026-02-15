import { os } from "@orpc/server";
import { z } from "zod";

export const router = os.router({
  sayHello: os
    .route({ method: "POST", path: "/say-hello" })
    .input(z.object({ name: z.string().optional() }))
    .output(z.string())
    .handler(async ({ input }) => {
      return `Hello, ${input.name ?? "world"}!`;
    }),
});
