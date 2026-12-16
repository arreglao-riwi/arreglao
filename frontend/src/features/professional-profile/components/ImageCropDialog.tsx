import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, X } from "lucide-react";

type ImageCropDialogProps = {
  file: File;
  onCancel: () => void;
  onSave: (croppedFile: File) => void;
};

type CropOffset = { x: number; y: number };

const CROP_SIZE = 288;
const OUTPUT_SIZE = 1024;

export function ImageCropDialog({ file, onCancel, onSave }: ImageCropDialogProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const dragStart = useRef<{ pointerX: number; pointerY: number; x: number; y: number } | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<CropOffset>({ x: 0, y: 0 });
  const [isImageReady, setIsImageReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function getCropBounds(nextZoom = zoom) {
    const image = imageRef.current;
    if (!image || image.naturalWidth === 0 || image.naturalHeight === 0) return { x: 0, y: 0 };

    const scale = Math.max(CROP_SIZE / image.naturalWidth, CROP_SIZE / image.naturalHeight) * nextZoom;
    return {
      x: Math.max(0, (image.naturalWidth * scale - CROP_SIZE) / 2),
      y: Math.max(0, (image.naturalHeight * scale - CROP_SIZE) / 2),
    };
  }

  function updateZoom(value: number) {
    setZoom(value);
    const bounds = getCropBounds(value);
    setOffset((current) => ({
      x: Math.max(-bounds.x, Math.min(bounds.x, current.x)),
      y: Math.max(-bounds.y, Math.min(bounds.y, current.y)),
    }));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      x: offset.x,
      y: offset.y,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return;
    const bounds = getCropBounds();
    setOffset({
      x: Math.max(-bounds.x, Math.min(bounds.x, dragStart.current.x + event.clientX - dragStart.current.pointerX)),
      y: Math.max(-bounds.y, Math.min(bounds.y, dragStart.current.y + event.clientY - dragStart.current.pointerY)),
    });
  }

  function handlePointerUp() {
    dragStart.current = null;
  }

  function saveCrop() {
    const image = imageRef.current;
    if (!image || !isImageReady) return;

    const scale = Math.max(CROP_SIZE / image.naturalWidth, CROP_SIZE / image.naturalHeight) * zoom;
    const cropSize = CROP_SIZE / scale;
    const sourceX = image.naturalWidth / 2 - offset.x / scale - cropSize / 2;
    const sourceY = image.naturalHeight / 2 - offset.y / scale - cropSize / 2;
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const context = canvas.getContext("2d");

    if (!context) {
      setError("No se pudo preparar el recorte. Intenta con otra imagen.");
      return;
    }

    context.drawImage(image, sourceX, sourceY, cropSize, cropSize, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    canvas.toBlob((blob) => {
      if (!blob) {
        setError("No se pudo preparar el recorte. Intenta con otra imagen.");
        return;
      }
      const baseName = file.name.replace(/\.[^.]+$/, "") || "foto-perfil";
      onSave(new File([blob], `${baseName}-perfil.jpg`, { type: "image/jpeg", lastModified: Date.now() }));
    }, "image/jpeg", 0.92);
  }

  const image = imageRef.current;
  const imageScale = image && image.naturalWidth > 0 && image.naturalHeight > 0
    ? Math.max(CROP_SIZE / image.naturalWidth, CROP_SIZE / image.naturalHeight) * zoom
    : 1;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0b0f14]/75 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel();
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="crop-title" className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="crop-title" className="font-display text-xl font-bold text-navy">Recorta tu foto</h2>
            <p className="mt-1 text-sm text-ink-muted">Arrastra la imagen y ajusta el zoom.</p>
          </div>
          <button type="button" onClick={onCancel} aria-label="Cerrar recortador" className="rounded-full p-2 text-ink-muted transition hover:bg-surface hover:text-navy">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="my-6 flex justify-center">
          <div
            className="relative h-72 w-72 touch-none cursor-grab overflow-hidden rounded-full bg-[#0b0f14] active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {previewUrl && (
              <img
                ref={imageRef}
                src={previewUrl}
                alt="Ajusta el recorte de tu foto"
                draggable={false}
                onLoad={() => setIsImageReady(true)}
                className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
                style={{
                  width: image ? image.naturalWidth * imageScale : undefined,
                  height: image ? image.naturalHeight * imageScale : undefined,
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />
            )}
          </div>
        </div>

        <label className="block text-sm font-medium text-navy">
          Zoom
          <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => updateZoom(Number(event.target.value))} className="mt-3 block w-full accent-[#0b1a5c]" />
        </label>

        {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-ink-muted transition hover:bg-surface">
            Cancelar
          </button>
          <button type="button" onClick={saveCrop} disabled={!isImageReady} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-navy transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">
            <Check aria-hidden="true" className="h-4 w-4" />
            Usar foto
          </button>
        </div>
      </section>
    </div>
  );
}
