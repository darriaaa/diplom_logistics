"use client";

import React, { useRef, useState } from "react";

export function Box3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ rx: 0, ry: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    // Convert mouse movement to 3D rotation angles (limit to 35 degrees)
    const ry = (x / (rect.width / 2)) * 35;
    const rx = -(y / (rect.height / 2)) * 35;

    setCoords({ rx, ry });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const style = isHovered
    ? ({
        transform: `rotateX(${coords.rx}deg) rotateY(${coords.ry}deg)`,
      } as React.CSSProperties)
    : {};

  return (
    <div className="box-3d-wrapper">
      <div
        ref={containerRef}
        className="box-3d-container"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className={`box-3d-scene ${isHovered ? "hovered" : "animating"}`} style={style}>
          {/* Front Face */}
          <div className="box-face face-front">
            <div className="tape-vertical"></div>
            <div className="face-content">
              <span className="brand-logo">NexRoute</span>
              <div className="stamps-row">
                <span className="stamp-item fragile">🍷</span>
                <span className="stamp-item arrow-up">↑↑</span>
              </div>
            </div>
          </div>

          {/* Back Face */}
          <div className="box-face face-back">
            <div className="tape-vertical"></div>
            <div className="face-content">
              <span className="stamp-item danger">⚠️</span>
              <span className="brand-logo small">LOGISTICS</span>
            </div>
          </div>

          {/* Left Face */}
          <div className="box-face face-left">
            <div className="face-content">
              <div className="shipping-label">
                <div className="barcode">
                  <div className="bar bar-1"></div>
                  <div className="bar bar-2"></div>
                  <div className="bar bar-3"></div>
                  <div className="bar bar-4"></div>
                  <div className="bar bar-5"></div>
                </div>
                <span className="label-text">EXPRESS SERVICE</span>
              </div>
            </div>
          </div>

          {/* Right Face */}
          <div className="box-face face-right">
            <div className="face-content">
              <div className="shipping-label code-label">
                <span className="tracking-code">NEX-9852-UA</span>
                <span className="destination">KYIV / LVIW</span>
              </div>
            </div>
          </div>

          {/* Top Face */}
          <div className="box-face face-top">
            <div className="tape-horizontal"></div>
          </div>

          {/* Bottom Face */}
          <div className="box-face face-bottom">
            <div className="tape-horizontal"></div>
          </div>
        </div>
        <div className="box-shadow-3d"></div>
      </div>
    </div>
  );
}
