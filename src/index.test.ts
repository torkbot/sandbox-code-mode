import assert from "node:assert/strict";
import test from "node:test";

import type {
  SandboxBootOptions,
  SandboxDefinition,
  SandboxInstance,
} from "@torkbot/sandbox";
import { SandboxNodeRuntime } from "@torkbot/code-mode/sandbox-node";

import { openSandboxCodeMode } from "./index.ts";

test("openSandboxCodeMode boots the supplied definition and pairs its cwd with code mode", async () => {
  const sandbox = createSandboxInstance();
  let observedBoot: SandboxBootOptions | undefined;
  const definition: SandboxDefinition = {
    environmentFacts: () => [],
    async boot(options) {
      observedBoot = options;
      return sandbox.instance;
    },
  };

  await using session = await openSandboxCodeMode({
    definition,
    boot: {
      cwd: "/workspace",
      hostname: "code-mode-test",
    },
    nodePath: "/usr/bin/node",
  });

  assert.deepEqual(observedBoot, {
    cwd: "/workspace",
    hostname: "code-mode-test",
  });
  assert.equal(session.sandbox, sandbox.instance);
  assert.ok(session.runtime instanceof SandboxNodeRuntime);
});

test("session close owns the VM lifecycle and is idempotent", async () => {
  const sandbox = createSandboxInstance();
  const definition: SandboxDefinition = {
    environmentFacts: () => [],
    async boot() {
      return sandbox.instance;
    },
  };
  const session = await openSandboxCodeMode({
    definition,
    boot: { cwd: "/workspace" },
    nodePath: "/usr/bin/node",
  });

  await Promise.all([
    session.close(),
    session.close(),
    session[Symbol.asyncDispose](),
  ]);

  assert.equal(sandbox.closeCalls(), 1);
});

function createSandboxInstance(): {
  readonly instance: SandboxInstance;
  closeCalls(): number;
} {
  let closeCalls = 0;
  const unsupported = (): never => {
    throw new Error("not used by this lifecycle contract test");
  };
  const close = async (): Promise<void> => {
    closeCalls += 1;
  };

  return {
    instance: {
      fs: {
        stat: unsupported,
        readDir: unsupported,
        readFile: unsupported,
        writeFile: unsupported,
        mkdir: unsupported,
        remove: unsupported,
        rename: unsupported,
      },
      environmentFacts: async () => [],
      exec: unsupported,
      spawn: unsupported,
      pty: unsupported,
      close,
      [Symbol.asyncDispose]: close,
    },
    closeCalls: () => closeCalls,
  };
}
