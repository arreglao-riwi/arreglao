import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, Plus, Trash2, UserRound } from "lucide-react";
import { ImageCropDialog } from "./ImageCropDialog";

type PhotoUploaderProps = {
  label: string;
  description: string;
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
};

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxPhotoSize = 8 * 1024 * 1024;

export function PhotoUploader({
  label,
  description,
  multiple = false,
  onFilesChange,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [fileToCrop, setFileToCrop] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  function updateFiles(nextFiles: File[]) {
    setFiles(nextFiles);
    onFilesChange(nextFiles);
  }

  function acceptFiles(fileList: FileList | null) {
    if (!fileList) return;
    const selectedFiles = Array.from(fileList);
    const invalidFile = selectedFiles.find((file) => !acceptedTypes.includes(file.type));
    if (invalidFile) {
      setError("Usa imágenes JPG, PNG o WebP.");
      return;
    }
    const oversizedFile = selectedFiles.find((file) => file.size > maxPhotoSize);
    if (oversizedFile) {
      setError("Cada imagen debe pesar menos de 8 MB.");
      return;
    }
    setError("");

    if (!multiple) {
      setFileToCrop(selectedFiles[0] ?? null);
      return;
    }

    updateFiles([...files, ...selectedFiles]);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    acceptFiles(event.currentTarget.files);
    event.currentTarget.value = "";
  }

  function handlePhotoDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDraggingPhoto(false);
    acceptFiles(event.dataTransfer.files);
  }

  function removeFile(indexToRemove: number) {
    updateFiles(files.filter((_, index) => index !== indexToRemove));
  }

  function saveCroppedPhoto(file: File) {
    updateFiles([file]);
    setFileToCrop(null);
  }

  return (
    <div>
      <div className="mb-2">
        <p className="text-sm font-semibold text-navy">{label}</p>
        <p className="mt-1 text-xs leading-5 text-ink-muted">{description}</p>
      </div>

      {multiple ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {previews.map((preview, index) => (
            <div key={`${files[index]?.name}-${index}`} className="group relative aspect-square overflow-hidden rounded-xl bg-surface">
              <img src={preview} alt={`${label}, foto ${index + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeFile(index)}
                aria-label={`Quitar foto ${index + 1}`}
                className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-navy opacity-100 shadow transition hover:bg-red-50 hover:text-red-700 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-outline bg-surface px-3 text-center transition hover:border-navy hover:bg-surface-container"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy shadow-sm">
              <Plus aria-hidden="true" className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold text-navy">Agregar fotos</span>
          </button>
          <input ref={inputRef} type="file" accept={acceptedTypes.join(",")} multiple onChange={handleChange} className="sr-only" />
        </div>
      ) : (
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDraggingPhoto(true);
            }}
            onDragLeave={() => setIsDraggingPhoto(false)}
            onDrop={handlePhotoDrop}
            aria-label="Arrastra una imagen o toca para elegir la foto de perfil"
            className={`group relative inline-flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-surface text-navy transition ${isDraggingPhoto ? "scale-105 border-navy ring-4 ring-primary/60" : "border-outline hover:border-navy hover:ring-4 hover:ring-navy/10"}`}
          >
            {previews[0] ? (
              <img src={previews[0]} alt="Vista previa circular de foto de perfil" className="h-full w-full object-cover" />
            ) : (
              <UserRound aria-hidden="true" className="h-12 w-12 text-ink-muted" />
            )}
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-navy/80 py-2 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
              <ImagePlus aria-hidden="true" className="h-3.5 w-3.5" />
              Cambiar
            </span>
          </button>
          <div>
            <p className="max-w-40 text-sm font-semibold leading-5 text-navy">Arrastra una foto o toca el círculo</p>
            <p className="mt-2 text-xs text-ink-muted">JPG, PNG o WebP · Máximo 8 MB</p>
            <input ref={inputRef} type="file" accept={acceptedTypes.join(",")} onChange={handleChange} className="sr-only" />
          </div>
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
      {multiple && files.length > 0 && (
        <p className="mt-2 text-xs text-ink-muted" aria-live="polite">
          {files.length} {files.length === 1 ? "foto agregada" : "fotos agregadas"}. Puedes seguir añadiendo más.
        </p>
      )}

      {fileToCrop && (
        <ImageCropDialog file={fileToCrop} onCancel={() => setFileToCrop(null)} onSave={saveCroppedPhoto} />
      )}
    </div>
  );
}
