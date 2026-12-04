"use client";
import { fitWithin } from "./admin";

const ERRO_FORMATO =
  "Não consegui abrir essa foto. Tente uma foto em JPG ou PNG (no iPhone: Ajustes › Câmera › Formatos › Mais Compatível).";

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(ERRO_FORMATO));
    };
    img.src = url;
  });
}

/** Reduz para no máximo `maxSize` px no maior lado e converte para WebP. */
export async function compressImage(file: File, maxSize = 1600, quality = 0.82): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("O arquivo escolhido não é uma imagem.");
  const img = await loadImage(file);
  const { width, height } = fitWithin(img.naturalWidth, img.naturalHeight, maxSize);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error(ERRO_FORMATO);
  ctx.drawImage(img, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
  if (blob && blob.type === "image/webp") return blob;
  const jpeg = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!jpeg) throw new Error(ERRO_FORMATO);
  return jpeg;
}
