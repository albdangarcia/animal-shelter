import { test } from "node:test";
import assert from "node:assert/strict";
import { AiAssistantSettingSchema } from "./ai-assistant.schemas";

test("the switch takes on or off", () => {
  assert.deepEqual(AiAssistantSettingSchema.parse({ enabled: true }), { enabled: true });
  assert.deepEqual(AiAssistantSettingSchema.parse({ enabled: false }), { enabled: false });
});

test("anything that is not a boolean is refused, a string 'false' included", () => {
  for (const value of ["false", "true", 0, 1, null, undefined]) {
    assert.equal(
      AiAssistantSettingSchema.safeParse({ enabled: value }).success,
      false,
      String(value),
    );
  }
  assert.equal(AiAssistantSettingSchema.safeParse({}).success, false);
});
