import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  task: z.string().trim().min(1).max(500),
  difficulty: z.enum(["easy", "medium", "hard"]),
  importance: z.enum(["normal", "important", "urgent"]),
  lang: z.enum(["en", "ru"]),
});

export type StepPlan = { intro: string; steps: { title: string; detail: string }[]; error?: string };

export const breakIntoSteps = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }): Promise<StepPlan> => {
    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const language = data.lang === "ru" ? "Russian" : "English";
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: `You are Rokky, a caring, friendly little digital dinosaur friend who helps people focus. Break the user's task into 3 to 5 simple, concrete, doable steps, each fitting one 25-minute focus session. Harder tasks may need more steps; urgent tasks should put the most important thing first. "intro" is one short warm reassuring sentence like "Don't worry, we'll sort it all out! Here's your plan:". Each step title is a short action (max 60 chars), detail is one sentence. Reply entirely in ${language}.`,
        input: `Task: ${data.task}\nDifficulty: ${data.difficulty}\nImportance: ${data.importance}`,
        text: {
          format: {
            type: "json_schema", name: "plan", strict: true,
            schema: {
              type: "object", additionalProperties: false, required: ["intro", "steps"],
              properties: {
                intro: { type: "string" },
                steps: { type: "array", items: { type: "object", additionalProperties: false, required: ["title", "detail"], properties: { title: { type: "string" }, detail: { type: "string" } } } },
              },
            },
          },
        },
      });
      let text = "";
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta") text += ev.delta;
      }
      const parsed = JSON.parse(text) as StepPlan;
      return { intro: parsed.intro, steps: parsed.steps.slice(0, 5) };
    } catch (e) {
      console.error("breakIntoSteps failed", e);
      const code = e instanceof GatewayError ? e.httpStatus : 0;
      return { intro: "", steps: [], error: code === 429 ? "busy" : code === 402 ? "credits" : "failed" };
    }
  });
