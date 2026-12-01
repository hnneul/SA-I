"use client";

import { useEffect, useRef, useState } from "react";

const CIRCLE = 300; // 잘라 낼 동그라미 지름(px, 15-A2)
const OUT = 512; // 저장할 사진 크기(px)
const MAX_ZOOM = 4;

// 사진이 영역(와 동그라미)을 꽉 채우는 배율
const coverScale = (img: HTMLImageElement, a: { w: number; h: number }) =>
  Math.max(Math.max(a.w, CIRCLE) / img.naturalWidth, Math.max(a.h, CIRCLE) / img.naturalHeight);

type PhotoCropperProps = {
  file: File;
  onCancel: () => void;
  onDone: (photo: Blob) => void;
};

// 15-A2 사진 영역 맞추기: 사진을 끌어서(+두 손가락·휠로 확대) 동그라미 안에 맞춘 뒤 정사각 JPEG로 잘라 냄
export default function PhotoCropper({ file, onCancel, onDone }: PhotoCropperProps) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // 동그라미 왼쪽 위 기준 사진 위치
  const area = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 }); // 사진 영역 크기
  const [zoom, setZoom] = useState(1); // 꽉 채운 크기 기준 확대 배율 (1~4)
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const cancel = useRef(onCancel);
  useEffect(() => {
    cancel.current = onCancel;
  });

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const a = { w: area.current?.clientWidth ?? CIRCLE, h: area.current?.clientHeight ?? CIRCLE };
      const s = coverScale(image, a);
      setBox(a);
      setPos({ x: (CIRCLE - image.naturalWidth * s) / 2, y: (CIRCLE - image.naturalHeight * s) / 2 });
      setImg(image);
    };
    image.onerror = () => cancel.current(); // 이미지가 아닌 파일
    image.src = url;
    return () => {
      image.onerror = null;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // 처음엔 사진 영역을 꽉 채우는 배율(15-A2). 위치는 동그라미만 비지 않게 묶음 → 확대 없이도 위아래·좌우로 움직임
  // (좌표는 동그라미 왼쪽 위 기준. 끌면 영역 끝이 잠깐 비어 보일 수 있음)
  const base = img ? coverScale(img, box) : 1;
  const scale = base * zoom;
  const w = (img?.naturalWidth ?? 0) * scale;
  const h = (img?.naturalHeight ?? 0) * scale;
  const clamp = (v: number, size: number) => Math.min(0, Math.max(CIRCLE - size, v));

  // 동그라미 가운데를 기준으로 확대·축소
  const zoomTo = (z: number) => {
    if (!img) return;
    const nz = Math.min(MAX_ZOOM, Math.max(1, z));
    const ns = base * nz;
    const cx = (CIRCLE / 2 - pos.x) / scale;
    const cy = (CIRCLE / 2 - pos.y) / scale;
    setZoom(nz);
    setPos({
      x: clamp(CIRCLE / 2 - cx * ns, img.naturalWidth * ns),
      y: clamp(CIRCLE / 2 - cy * ns, img.naturalHeight * ns),
    });
  };
  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const release = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    pinch.current = null;
    // 두 손가락 중 하나만 떼면 남은 손가락으로 다시 끌기 시작
    const rest = [...pointers.current.values()][0];
    drag.current = rest ? { x: rest.x, y: rest.y, px: pos.x, py: pos.y } : null;
  };

  const done = () => {
    if (!img) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = OUT;
    canvas.getContext("2d")!.drawImage(img, -pos.x / scale, -pos.y / scale, CIRCLE / scale, CIRCLE / scale, 0, 0, OUT, OUT);
    canvas.toBlob((blob) => blob && onDone(blob), "image/jpeg", 0.9);
  };

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-app flex-col bg-white">
      <div className="flex h-14 shrink-0 items-center justify-between px-6">
        <button type="button" onClick={onCancel} className="h-11 w-[60px] text-left text-base font-bold text-ink-sub">
          취소
        </button>
        <h1 className="text-lg font-bold">사진 영역 맞추기</h1>
        <button type="button" onClick={done} disabled={!img} className="h-11 w-[60px] text-right text-base font-bold text-[#088061] disabled:text-disabled">
          완료
        </button>
      </div>
      <div
        ref={area}
        className="relative mt-6 aspect-[402/536] w-full touch-none overflow-hidden bg-ink select-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.current.size === 2) {
            drag.current = null;
            pinch.current = { dist: distance(), zoom };
          } else drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
        }}
        onPointerMove={(e) => {
          if (!pointers.current.has(e.pointerId)) return;
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const p = pinch.current;
          if (p && pointers.current.size === 2) return zoomTo((p.zoom * distance()) / p.dist);
          const d = drag.current;
          if (d) setPos({ x: clamp(d.px + e.clientX - d.x, w), y: clamp(d.py + e.clientY - d.y, h) });
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onWheel={(e) => zoomTo(zoom * Math.exp(-e.deltaY / 500))}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: CIRCLE, height: CIRCLE }}>
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.src} alt="" draggable={false} className="absolute max-w-none" style={{ left: pos.x, top: pos.y, width: w, height: h }} />
          )}
          {/* 동그라미 밖은 어둡게 */}
          <div className="pointer-events-none absolute inset-0 rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-ink-sub">사진을 움직여 위치를 맞춰 주세요.</p>
    </div>
  );
}
