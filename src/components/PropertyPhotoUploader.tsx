import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import {
  Camera,
  ImagePlus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PRESET_GALLERY_OPTIONS } from '../services/propertyRepository';
import {
  captureVideoFrameAsDataUrl,
  compressImageFile,
} from '../utils/imageUpload';
import { ResilientImage } from './ResilientImage';

interface PropertyPhotoUploaderProps {
  images: string[];
  onChange: (nextImages: string[]) => void;
}

const MAX_PHOTOS = 10;

export function PropertyPhotoUploader({
  images,
  onChange,
}: PropertyPhotoUploaderProps) {
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment'
  );
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setActiveStream(null);
    setCameraReady(false);
  };

  // Stop hardware camera cleanly on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Attach MediaStream only AFTER <video> is mounted in DOM
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!cameraOpen || !activeStream || !videoEl) return;

    let cancelled = false;
    videoEl.srcObject = activeStream;

    const handleReady = () => {
      if (!cancelled) {
        setCameraReady(true);
      }
    };

    videoEl.addEventListener('loadedmetadata', handleReady);
    videoEl
      .play()
      .then(() => {
        if (!cancelled && videoEl.readyState >= 2) {
          setCameraReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCameraError(
            'Unable to start live camera preview in this browser. Use "Open Device Camera" or pick from your gallery below.'
          );
        }
      });

    return () => {
      cancelled = true;
      videoEl.removeEventListener('loadedmetadata', handleReady);
    };
  }, [cameraOpen, activeStream]);

  const startLiveCamera = async (mode: 'environment' | 'user') => {
    setUploadError(null);
    setCameraError(null);
    stopCameraStream();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      nativeCameraInputRef.current?.click();
      return;
    }

    setCameraOpen(true);

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode } },
          audio: false,
        });
      } catch {
        // Fallback to any available webcam when exact facingMode isn't supported
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      setActiveStream(stream);
    } catch {
      setCameraError(
        'Camera permission was blocked or no live camera was detected. You can still use your device camera or pick a photo from your gallery.'
      );
      setCameraReady(false);
    }
  };

  const closeCamera = () => {
    stopCameraStream();
    setCameraOpen(false);
    setCameraError(null);
  };

  const handleSwitchCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    void startLiveCamera(nextMode);
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current || !cameraReady) return;
    if (images.length >= MAX_PHOTOS) {
      setCameraError(`You can attach up to ${MAX_PHOTOS} photos per property.`);
      return;
    }
    try {
      const dataUrl = captureVideoFrameAsDataUrl(videoRef.current);
      onChange([...images, dataUrl]);
      closeCamera();
    } catch {
      setCameraError('Could not capture photo. Please try again.');
    }
  };

  const processFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const remainingSlots = MAX_PHOTOS - images.length;
    if (remainingSlots <= 0) {
      setUploadError(
        `Maximum of ${MAX_PHOTOS} photos reached. Remove one to add more.`
      );
      return;
    }

    setUploadError(null);
    setIsProcessing(true);

    try {
      const slice = files.slice(0, remainingSlots);
      const compressed: string[] = [];
      const failedNames: string[] = [];

      for (const file of slice) {
        try {
          const dataUrl = await compressImageFile(file);
          compressed.push(dataUrl);
        } catch {
          failedNames.push(file.name);
        }
      }

      if (compressed.length > 0) {
        onChange([...images, ...compressed]);
      }

      if (failedNames.length > 0) {
        setUploadError(
          `Skipped unsupported file(s): ${failedNames.join(', ')}. Please select JPG, PNG, or WebP images.`
        );
      } else if (files.length > remainingSlots) {
        setUploadError(
          `Added ${remainingSlots} photo(s). Maximum limit is ${MAX_PHOTOS} photos per listing.`
        );
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      void processFiles(event.target.files);
    }
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      void processFiles(event.dataTransfer.files);
    }
  };

  const handleSetAsCover = (index: number) => {
    if (index === 0) return;
    const selected = images[index];
    const rest = images.filter((_, idx) => idx !== index);
    onChange([selected, ...rest]);
  };

  const handleRemoveImage = (index: number) => {
    onChange(images.filter((_, idx) => idx !== index));
  };

  const handleAppendPreset = (url: string) => {
    setUploadError(null);
    if (images.includes(url)) return;
    if (images.length >= MAX_PHOTOS) {
      setUploadError(`Maximum of ${MAX_PHOTOS} photos reached.`);
      return;
    }
    onChange([...images, url]);
  };

  return (
    <div className="pt-2 border-t border-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-xs font-medium text-slate-700">
            Property Photo Gallery
          </span>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Upload photos from your gallery or take a photo directly ({images.length}/
            {MAX_PHOTOS} added · first photo is the cover).
          </p>
        </div>

        {/* Hidden file inputs: Gallery (multi-select) + Native Camera fallback */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileInputChange}
          className="hidden"
        />
        <input
          ref={nativeCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileInputChange}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isProcessing || images.length >= MAX_PHOTOS}
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#0F4C3A]" />
            <span>Upload from Gallery</span>
          </button>

          <button
            type="button"
            disabled={isProcessing || images.length >= MAX_PHOTOS}
            onClick={() => void startLiveCamera(facingMode)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Take a Photo</span>
          </button>
        </div>
      </div>

      {/* Live Camera Viewfinder Panel */}
      {cameraOpen && (
        <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 text-white">
            <span className="text-xs font-medium flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-400" />
              <span>Camera Capture</span>
            </span>
            <button
              type="button"
              onClick={closeCamera}
              aria-label="Close camera"
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {cameraError ? (
            <div className="p-6 text-center space-y-4">
              <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                {cameraError}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    nativeCameraInputRef.current?.click();
                    closeCamera();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Open Device Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    galleryInputRef.current?.click();
                    closeCamera();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose from Gallery</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              <div className="relative aspect-[16/10] max-h-[340px] mx-auto bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  playsInline
                  autoPlay
                  muted
                  className="w-full h-full object-cover"
                />
                {!cameraReady && (
                  <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-300">
                    Starting camera preview...
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Switch Camera</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeCamera}
                    className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!cameraReady}
                    onClick={handleCapturePhoto}
                    className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-slate-950 bg-white hover:bg-slate-100 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Capture Photo</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border border-dashed p-5 text-center transition-colors ${
          isDragging
            ? 'border-[#0F4C3A] bg-[#0F4C3A]/5'
            : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
        }`}
      >
        <p className="text-xs font-medium text-slate-700">
          {isProcessing
            ? 'Optimizing photos for fast loading...'
            : 'Drag and drop property photos here, or use Upload from Gallery / Take a Photo above.'}
        </p>
        <p className="text-[11px] text-slate-500 mt-1">
          Supports JPG, PNG, and WebP · Automatically compressed for smooth
          offline &amp; browser storage.
        </p>
      </div>

      {uploadError && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {uploadError}
        </p>
      )}

      {/* Uploaded Photo Thumbnails Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((src, index) => {
            const stableKey = `${src.slice(0, 40)}-${src.length}-${index}`;
            return (
              <div
                key={stableKey}
                className={`group relative rounded-xl overflow-hidden border bg-slate-100 ${
                  index === 0
                    ? 'border-[#0F4C3A] ring-1 ring-[#0F4C3A]'
                    : 'border-slate-200'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ResilientImage
                    src={src}
                    alt={`Property photo ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="px-2.5 py-2 bg-white border-t border-slate-100 flex items-center justify-between gap-2">
                  {index === 0 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F4C3A]">
                      <Star className="w-3 h-3 fill-[#0F4C3A]" />
                      Cover Photo
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSetAsCover(index)}
                      className="text-[11px] font-medium text-slate-600 hover:text-[#0F4C3A] transition-colors cursor-pointer"
                    >
                      Set as Cover
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    aria-label={`Remove photo ${index + 1}`}
                    className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick sample architectural presets for effortless testing */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-xs text-slate-500 inline-flex items-center gap-1">
          <ImagePlus className="w-3.5 h-3.5" />
          Or pick sample photo:
        </span>
        {PRESET_GALLERY_OPTIONS.map((opt) => (
          <button
            key={opt.url}
            type="button"
            onClick={() => handleAppendPreset(opt.url)}
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
          >
            + {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
