import { test } from "node:test";
import assert from "node:assert/strict";
import { AiProviderConfigError } from "./provider-guard";
import { getToolApprovalSecret, hasToolApprovalSecret } from "./approval-secret";

test("an unset, empty or blank AI_TOOL_APPROVAL_SECRET is not a secret", () => {
  assert.equal(hasToolApprovalSecret({}), false);
  assert.equal(hasToolApprovalSecret({ AI_TOOL_APPROVAL_SECRET: "" }), false);
  assert.equal(hasToolApprovalSecret({ AI_TOOL_APPROVAL_SECRET: "   " }), false);
  assert.equal(hasToolApprovalSecret({ AI_TOOL_APPROVAL_SECRET: "s3cret" }), true);
});

test("hasToolApprovalSecret agrees with getToolApprovalSecret", () => {
  const saved = process.env.AI_TOOL_APPROVAL_SECRET;
  try {
    for (const value of [undefined, "", "  ", "s3cret"]) {
      if (value === undefined) delete process.env.AI_TOOL_APPROVAL_SECRET;
      else process.env.AI_TOOL_APPROVAL_SECRET = value;
      if (hasToolApprovalSecret()) {
        assert.equal(getToolApprovalSecret(), value?.trim());
      } else {
        assert.throws(() => getToolApprovalSecret(), AiProviderConfigError);
      }
    }
  } finally {
    if (saved === undefined) delete process.env.AI_TOOL_APPROVAL_SECRET;
    else process.env.AI_TOOL_APPROVAL_SECRET = saved;
  }
});
