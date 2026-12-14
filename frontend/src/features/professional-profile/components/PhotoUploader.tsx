import { useEffect, useState, type ChangeEvent } from "react";
import { ImagePlus } from "lucide-react";

type PhotoUploaderProps = {
  label: string;
  description: string;
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
};

export function PhotoUploader({
  label,
  description,
  multiple = false,
  onFilesChange,
}: PhotoUploaderProps) {
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(
    () => () => previews.forEach((preview) => URL.revokeObjectURL(preview)),
    [previews],
  );

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    setPreviews(files.map((file) => URL.createObjectURL(file)));
    onFilesChange(files);
  }

  return (
    <div>
      <div className="mb-2">
        <p className="text-sm font-semibold text-navy">{label}</p>
        <p className="mt-1 text-xs leading-5 text-ink-muted">{description}</p>
      </div>
      <label className="group relative flex min-h-36 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl bg-surface text-center transition hover:bg-surface-container focus-within:ring-2 focus-within:ring-navy">
        {previews.length > 0 ? (
          <div className={`grid h-full min-h-36 w-full gap-2 p-2 ${multiple ? "grid-cols-2" : "grid-cols-1"}`}>
            {previews.slice(0, multiple ? 4 : 1).map((preview, index) => (
              <img
                key={preview}
                src={preview}
                alt={`${label}, vista previa ${index + 1}`}
                className="h-32 w-full rounded-lg object-cover"
              />
            ))}
            {multiple && previews.length > 4 && (
              <span className="absolute bottom-4 right-4 rounded-full bg-navy px-2.5 py-1 text-xs font-semibold text-white">
                +{previews.length - 4}
              </span>
            )}
          </div>
        ) : (
          <span className="flex flex-col items-center gap-2 px-4 py-6 text-ink-muted">
            <ImagePlus aria-hidden="true" className="h-6 w-6 stroke-[1.5]" />
            <span className="text-sm font-medium text-navy">Seleccionar {multiple ? "fotos" : "foto"}</span>
            <span className="text-xs">JPG o PNG</span>
          </span>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          onChange={handleChange}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}
