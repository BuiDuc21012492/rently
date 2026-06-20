"use client";

import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { uploadProductImages } from "@/services/product.service";
import type { ProductImage } from "@/types/product.type";

interface ProductImageUploadProps {
  value: ProductImage[];
  onChange: (images: ProductImage[]) => void;
}

export default function ProductImageUpload({ value, onChange }: ProductImageUploadProps) {
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Helper to re-calculate displayOrder and cover flag
  const normalizeImages = (images: ProductImage[]): ProductImage[] => {
    return images.map((img, index) => ({
      ...img,
      displayOrder: index,
      isCover: index === 0
    }));
  };

  const onDrop = useCallback(
    async (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError(null);

      // 1. Validate total files limit
      if (value.length + acceptedFiles.length > 10) {
        setError("Đã vượt quá số lượng ảnh tối đa (Tối đa 10 ảnh)");
        return;
      }

      // 2. Process rejected files for validation messages
      if (rejectedFiles.length > 0) {
        const errors = rejectedFiles.map((f) => {
          const isLarge = f.file.size > 5 * 1024 * 1024;
          const isInvalidType = !["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(f.file.type);
          if (isLarge) return `File "${f.file.name}" quá lớn (Tối đa 5 MB)`;
          if (isInvalidType) return `Định dạng file "${f.file.name}" không được hỗ trợ (Chỉ hỗ trợ JPG, JPEG, PNG, WEBP)`;
          return `File "${f.file.name}" không hợp lệ`;
        });
        setError(errors[0]);
        return;
      }

      if (acceptedFiles.length === 0) return;

      setUploading(true);
      try {
        const urls = await uploadProductImages(acceptedFiles);
        const newImages: ProductImage[] = urls.map((url, i) => ({
          imageUrl: url,
          displayOrder: value.length + i,
          isCover: value.length === 0 && i === 0
        }));

        onChange(normalizeImages([...value, ...newImages]));
      } catch (err: any) {
        console.error(err);
        setError("Có lỗi xảy ra trong quá trình tải ảnh lên. Vui lòng thử lại.");
      } finally {
        setUploading(false);
      }
    },
    [value, onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: 5 * 1024 * 1024, // 5MB
    accept: {
      "image/jpeg": [],
      "image/jpg": [],
      "image/png": [],
      "image/webp": []
    }
  });

  const handleDelete = (indexToDelete: number) => {
    setError(null);
    const updated = value.filter((_, idx) => idx !== indexToDelete);
    onChange(normalizeImages(updated));
  };

  const moveLeft = (index: number) => {
    if (index === 0) return;
    const updated = [...value];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    onChange(normalizeImages(updated));
  };

  const moveRight = (index: number) => {
    if (index === value.length - 1) return;
    const updated = [...value];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    onChange(normalizeImages(updated));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-gray-700">Hình ảnh sản phẩm</label>
        <span className="text-xs text-gray-500">Tối đa 10 ảnh, dung lượng mỗi ảnh không quá 5MB. Ảnh đầu tiên sẽ là ảnh đại diện.</span>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-100 flex items-center gap-2">
          <svg className="h-4 w-4 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          {error}
        </div>
      )}

      {/* Drag & Drop Area */}
      {value.length < 10 && (
        <div
          {...getRootProps()}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition cursor-pointer ${
            isDragActive
              ? "border-blue-500 bg-blue-50/50"
              : "border-gray-300 bg-gray-50 hover:bg-gray-100/70 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
          }`}
        >
          <input {...getInputProps()} />
          <div className="rounded-full bg-white p-3 shadow-sm border border-gray-100 mb-3 text-gray-400">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-gray-700">Kéo thả ảnh vào đây</p>
          <p className="text-xs text-gray-500 mt-1">Hoặc bấm để chọn ảnh từ thiết bị</p>
          <span className="text-[10px] text-gray-400 mt-2 bg-white px-2 py-0.5 rounded-full border border-gray-100">Định dạng hỗ trợ: JPG, JPEG, PNG, WEBP</span>
        </div>
      )}

      {uploading && (
        <div className="flex items-center justify-center gap-2 text-sm text-gray-500 py-4">
          <svg className="animate-spin h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Đang tải ảnh lên...
        </div>
      )}

      {/* Previews & Reordering List */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pt-2">
          {value.map((image, index) => (
            <div
              key={index}
              className="relative aspect-square rounded-xl border border-gray-200 bg-gray-50 overflow-hidden group shadow-sm flex flex-col justify-between"
            >
              {/* Product Image */}
              <img
                src={image.imageUrl.startsWith("http") ? image.imageUrl : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${image.imageUrl}`}
                alt={`Product image ${index + 1}`}
                className="w-full h-full object-cover"
              />

              {/* Cover Tag */}
              {image.isCover && (
                <div className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
                  Ảnh đại diện
                </div>
              )}

              {/* Action Buttons overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex flex-col justify-between p-2">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(index)}
                    className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <div className="flex justify-between items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveLeft(index)}
                    className="p-1 bg-white/90 text-gray-700 rounded-md hover:bg-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>

                  <span className="text-[10px] font-semibold text-white">Thứ tự: {index + 1}</span>

                  <button
                    type="button"
                    disabled={index === value.length - 1}
                    onClick={() => moveRight(index)}
                    className="p-1 bg-white/90 text-gray-700 rounded-md hover:bg-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
