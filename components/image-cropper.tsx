"use client";

import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BACK_PHOTO_ASPECT, FRONT_PHOTO_ASPECT } from "@/lib/card-layout";

async function getCroppedImg(imageSrc: string, pixelCrop: Area) {
  const image = new Image();
  image.src = imageSrc;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return imageSrc;
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );
  return canvas.toDataURL("image/png");
}

type Props = {
  open: boolean;
  image: string | null;
  target: "frontPhoto" | "backPhoto" | null;
  onClose: () => void;
  onSave: (cropped: string) => void;
};

export function ImageCropper({ open, image, target, onClose, onSave }: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixelCrop, setPixelCrop] = useState<Area | null>(null);

  const onCropComplete = useCallback((_area: Area, croppedPixels: Area) => {
    setPixelCrop(croppedPixels);
  }, []);

  const handleSave = async () => {
    if (!image || !pixelCrop) return;
    const cropped = await getCroppedImg(image, pixelCrop);
    onSave(cropped);
    onClose();
  };
  const cropAspect = target === "backPhoto" ? BACK_PHOTO_ASPECT : FRONT_PHOTO_ASPECT;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Вырежьте игрока</DialogTitle>
        </DialogHeader>
        <div className="relative h-[420px] w-full overflow-hidden rounded-md border border-white/10">
          {image ? (
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              aspect={cropAspect}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
            />
          ) : null}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button onClick={handleSave}>Сохранить crop</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
