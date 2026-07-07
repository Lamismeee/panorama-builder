import { useEffect, useRef, useState } from "react";

import { downloadImageFile } from "../services/api";


const MIN_SCALE = 1;
const MAX_SCALE = 6;
const ZOOM_STEP = 0.25;


function ResultCard({ resultFilename, resultUrl, onReset }) {
  const [scale, setScale] = useState(MIN_SCALE);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const pointersRef = useRef(new Map());
  const dragRef = useRef(null);
  const pinchRef = useRef(null);
  const scaleRef = useRef(scale);
  const viewerRef = useRef(null);

  const resetView = () => {
    pointersRef.current.clear();
    dragRef.current = null;
    pinchRef.current = null;
    scaleRef.current = MIN_SCALE;
    setScale(MIN_SCALE);
    setPosition({ x: 0, y: 0 });
  };

  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);

  useEffect(() => {
    resetView();
  }, [resultUrl]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === viewerRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const applyScale = (nextScale) => {
    const clampedScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
    scaleRef.current = clampedScale;
    setScale(clampedScale);

    if (clampedScale === MIN_SCALE) {
      setPosition({ x: 0, y: 0 });
    }
  };

  const zoomBy = (amount) => {
    applyScale(scaleRef.current + amount);
  };

  const handleWheel = (event) => {
    event.preventDefault();
    zoomBy(event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP);
  };

  const handleDoubleClick = () => {
    applyScale(scaleRef.current === MIN_SCALE ? 2 : scaleRef.current + 1);
  };

  const rememberPointer = (event) => {
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
  };

  const getPointerDistance = () => {
    const points = Array.from(pointersRef.current.values());

    if (points.length < 2) {
      return 0;
    }

    return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
  };

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    rememberPointer(event);

    if (pointersRef.current.size === 2) {
      pinchRef.current = {
        distance: getPointerDistance(),
        scale: scaleRef.current,
      };
      dragRef.current = null;
      return;
    }

    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  };

  const handlePointerMove = (event) => {
    if (!pointersRef.current.has(event.pointerId)) {
      return;
    }

    rememberPointer(event);

    if (pointersRef.current.size >= 2 && pinchRef.current) {
      const nextDistance = getPointerDistance();

      if (pinchRef.current.distance > 0 && nextDistance > 0) {
        applyScale(
          pinchRef.current.scale * (nextDistance / pinchRef.current.distance),
        );
      }

      return;
    }

    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - dragRef.current.x;
    const deltaY = event.clientY - dragRef.current.y;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };

    if (scaleRef.current > MIN_SCALE) {
      setPosition((currentPosition) => ({
        x: currentPosition.x + deltaX,
        y: currentPosition.y + deltaY,
      }));
    }
  };

  const handlePointerEnd = (event) => {
    pointersRef.current.delete(event.pointerId);
    pinchRef.current = null;

    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  const toggleFullscreen = async () => {
    if (!viewerRef.current) {
      return;
    }

    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    await viewerRef.current.requestFullscreen();
  };

  const handleDownload = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!resultUrl) {
      return;
    }

    try {
      await downloadImageFile(
        resultUrl,
        resultFilename || "panorama-result.jpg",
      );
    } catch (error) {
      console.error(error);
      alert("Khong the tai anh Panorama. Vui long thu lai.");
    }
  };

  return (
    <section className={`result-card glass-card${resultUrl ? " has-result" : ""}`}>
      <div className="result-heading">
        <div>
          <span className="section-index">04</span>
          <h2>Kết quả Panorama</h2>
        </div>
        {resultUrl && <span className="success-badge">Hoàn thành</span>}
      </div>

      {resultUrl ? (
        <>
          <div className="result-viewer" ref={viewerRef}>
            <div className="result-toolbar" aria-label="Panorama zoom controls">
              <button
                className="zoom-button"
                type="button"
                onClick={() => zoomBy(ZOOM_STEP)}
                aria-label="Zoom in"
              >
                +
              </button>
              <button
                className="zoom-button"
                type="button"
                onClick={() => zoomBy(-ZOOM_STEP)}
                aria-label="Zoom out"
              >
                -
              </button>
              <button className="zoom-reset" type="button" onClick={resetView}>
                Reset
              </button>
              <button
                className="zoom-reset fullscreen-button"
                type="button"
                onClick={toggleFullscreen}
              >
                {isFullscreen ? "Thoát" : "Toàn màn hình"}
              </button>
            </div>
            <div
              className={`result-image-wrap${scale > MIN_SCALE ? " is-zoomed" : ""}`}
              onDoubleClick={handleDoubleClick}
              onPointerCancel={handlePointerEnd}
              onPointerDown={handlePointerDown}
              onPointerLeave={handlePointerEnd}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onWheel={handleWheel}
            >
              <img
                src={resultUrl}
                alt="Ảnh Panorama đã ghép"
                draggable="false"
                style={{
                  transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${scale})`,
                }}
              />
            </div>
          </div>
          <p className="result-success">Ghép ảnh thành công.</p>
          <div className="result-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleDownload}
            >
              Tải ảnh Panorama
            </button>
            <button className="btn btn-secondary" type="button" onClick={onReset}>
              Ghép ảnh khác
            </button>
          </div>
        </>
      ) : (
        <div className="result-placeholder">
          <span className="panorama-symbol" aria-hidden="true">
            ◫
          </span>
          <p>
            Ảnh Panorama sẽ hiển thị tại đây sau khi xử lý thành công.
          </p>
        </div>
      )}
    </section>
  );
}


export default ResultCard;
