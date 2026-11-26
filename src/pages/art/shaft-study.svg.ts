import { initialView, modelMarkup } from "../../lib/assembly-model.mjs";

export function GET() {
  const drawing = modelMarkup(initialView.angle, initialView.travel);
  return new Response(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300">' +
      drawing +
      "</svg>",
    {
      headers: { "Content-Type": "image/svg+xml" },
    },
  );
}
