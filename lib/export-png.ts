import { toPng } from "html-to-image";

export async function exportNodeToPng(node: HTMLElement, filename: string) {
  const dataUrl = await toPng(node, {
    cacheBust: true,
    quality: 1,
    pixelRatio: 2
  });

  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}
