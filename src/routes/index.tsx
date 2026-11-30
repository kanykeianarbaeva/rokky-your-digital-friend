import { createFileRoute } from "@tanstack/react-router";
import { RokkyApp } from "@/components/rokky/RokkyApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rokky — your digital friend · Pomodoro" },
      { name: "description", content: "Retro pixel Pomodoro timer with Rokky the dino, who studies, rests and celebrates with you." },
      { property: "og:title", content: "Rokky — your digital friend" },
      { property: "og:description", content: "Retro pixel Pomodoro timer with Rokky the dino." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RokkyApp,
});
