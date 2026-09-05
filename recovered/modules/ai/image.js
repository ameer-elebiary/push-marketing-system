// src/ai/image.ts
async function generateImage(ai, model, prompt) {
  const res = await ai.run(model, { prompt });
  const b64 = res?.image;
  if (!b64) throw new Error("no image returned");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
__name(generateImage, "generateImage");
