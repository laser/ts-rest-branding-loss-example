import { ServerInferRequest, ClientInferResponses, initContract } from '@ts-rest/core';
import { createExpressEndpoints, initServer } from '@ts-rest/express';
import express from 'express';
import { z } from 'zod';

const FooSchema = z.string().brand("Response");

export const EchoSchema = initContract().router({
  foo: {
    body: z.object({
      input: z.string(),
    }),
    method: 'POST',
    path: '/foo',
    responses: {
      200: z.object({
        output: FooSchema,
      }),
    },
  },
  bar: {
    body: z.object({
      input: FooSchema,
    }),
    method: 'POST',
    path: '/bar',
    responses: {
      200: z.object({
        output: z.string(),
      }),
    },
  },
});

class EchoController {
  private logger: (msg: string) => void;

  constructor(logger: (msg: string) => void) {
    this.logger = logger;
  }

  public async foo(
    req: ServerInferRequest<typeof EchoSchema>['foo'],
  ): Promise<ClientInferResponses<typeof EchoSchema>['foo']> {
    return {
      body: {
        output: FooSchema.parse(req.body.input),
      },
      status: 200,
      headers: new Headers(),
    };
  }

  public async bar(
    req: ServerInferRequest<typeof EchoSchema>['bar'],
  ): Promise<ClientInferResponses<typeof EchoSchema>['bar']> {
    return {
      body: {
        output: `you said: ${req.body.input}`,
      },
      status: 200,
      headers: new Headers(),
    };
  }
}

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const logger = (msg: string) => console.log(msg);

const controller = new EchoController(logger);

const router = initServer().router(EchoSchema, { foo: controller.foo.bind(controller), bar: controller.bar.bind(controller) });

createExpressEndpoints(EchoSchema, router, app);

// example stuff below

(async function() {
  const xxx = await controller.foo({ body: { input: "42" }});
  if (xxx.status !== 200) {
    throw new Error('not implemented');
  }

  const yyy = await controller.bar({ body: { input: xxx.body.output }});
})();


