import React from 'react';
import {
  ReportFrameCornerOrnament,
  ReportFrameStyle,
  ReportFrameThickness,
  ReportFrameWatermark,
  TemplateStyleConfig,
} from '../types/report';

export function resolveReportFrameStyle(styleConfig: TemplateStyleConfig): ReportFrameStyle {
  if (styleConfig.frameStyle) {
    return styleConfig.frameStyle;
  }
  if (!styleConfig.showOuterFrame) {
    return 'none';
  }
  return styleConfig.borderStyle === 'official-double' ? 'classic-double' : 'double-inset';
}

export function resolveFrameThicknessScale(thickness?: ReportFrameThickness): number {
  if (thickness === 'fine') return 0.78;
  if (thickness === 'bold') return 1.35;
  return 1;
}

/**
 * 8-Point Moroccan Star (Rub el Hizb / نجمة مغربية ثمانية) SVG Ornament
 */
export const MoroccanStarOrnamentSvg: React.FC<{
  primary: string;
  secondary: string;
  size?: number;
  className?: string;
}> = ({ primary, secondary, size = 12, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <rect
      x="4.5"
      y="4.5"
      width="15"
      height="15"
      stroke={primary}
      strokeWidth="1.8"
      fill="#ffffff"
    />
    <rect
      x="4.5"
      y="4.5"
      width="15"
      height="15"
      transform="rotate(45 12 12)"
      stroke={secondary}
      strokeWidth="1.8"
      fill="#ffffff"
    />
    <circle cx="12" cy="12" r="2.8" fill={primary} />
    <circle cx="12" cy="12" r="1.2" fill="#ffffff" />
  </svg>
);

/**
 * Top & Bottom Center Keystone Medallion (تاج محور الإطار)
 */
const FrameKeystoneCrest: React.FC<{
  primary: string;
  secondary: string;
  ornamentMode: ReportFrameCornerOrnament;
}> = ({ primary, secondary, ornamentMode }) => {
  if (ornamentMode === 'minimal') return null;

  return (
    <>
      {/* Top Center Keystone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[5px] left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 bg-white px-1.5"
      >
        <span
          className="h-[1px] w-3"
          style={{ backgroundColor: `${secondary}85` }}
        />
        {ornamentMode === 'moroccan-star' ? (
          <MoroccanStarOrnamentSvg primary={primary} secondary={secondary} size={10} />
        ) : (
          <span
            className="h-1.5 w-1.5 rotate-45"
            style={{
              backgroundColor: secondary,
              border: `0.75px solid ${primary}`,
            }}
          />
        )}
        <span
          className="h-[1px] w-3"
          style={{ backgroundColor: `${secondary}85` }}
        />
      </div>

      {/* Bottom Center Keystone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[5px] left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 bg-white px-1.5"
      >
        <span
          className="h-[1px] w-3"
          style={{ backgroundColor: `${secondary}85` }}
        />
        {ornamentMode === 'moroccan-star' ? (
          <MoroccanStarOrnamentSvg primary={primary} secondary={secondary} size={10} />
        ) : (
          <span
            className="h-1.5 w-1.5 rotate-45"
            style={{
              backgroundColor: primary,
              border: `0.75px solid ${secondary}`,
            }}
          />
        )}
        <span
          className="h-[1px] w-3"
          style={{ backgroundColor: `${secondary}85` }}
        />
      </div>
    </>
  );
};

/**
 * Print-Safe Subtle Center Watermark Emblem (علامة مائية خلفية رسمية شفافة)
 */
const ReportSheetWatermarkOverlay: React.FC<{
  watermark?: ReportFrameWatermark;
  primary: string;
  secondary: string;
}> = ({ watermark = 'none', primary, secondary }) => {
  if (!watermark || watermark === 'none') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
    >
      {watermark === 'ministry-emblem' && (
        <svg
          width="320"
          height="320"
          viewBox="0 0 240 240"
          fill="none"
          className="opacity-[0.038]"
        >
          <circle cx="120" cy="120" r="106" stroke={primary} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="120" cy="120" r="96" stroke={primary} strokeWidth="1.5" />
          <circle cx="120" cy="120" r="78" stroke={secondary} strokeWidth="1.2" />
          <rect
            x="64"
            y="64"
            width="112"
            height="112"
            stroke={primary}
            strokeWidth="2"
          />
          <rect
            x="64"
            y="64"
            width="112"
            height="112"
            transform="rotate(45 120 120)"
            stroke={secondary}
            strokeWidth="2"
          />
          {/* Moroccan Pentagram Star in Center */}
          <polygon
            points="120,72 131,105 166,105 138,125 148,158 120,138 92,158 102,125 74,105 109,105"
            stroke={primary}
            strokeWidth="2.5"
            fill="none"
          />
          <circle cx="120" cy="120" r="34" stroke={secondary} strokeWidth="1.2" />
        </svg>
      )}

      {watermark === 'memo-142' && (
        <svg
          width="330"
          height="330"
          viewBox="0 0 240 240"
          fill="none"
          className="opacity-[0.04]"
        >
          <circle cx="120" cy="120" r="104" stroke={primary} strokeWidth="2.5" />
          <circle cx="120" cy="120" r="95" stroke={secondary} strokeWidth="1.2" strokeDasharray="4 3" />
          <rect
            x="58"
            y="58"
            width="124"
            height="124"
            rx="8"
            stroke={primary}
            strokeWidth="1.8"
          />
          <rect
            x="58"
            y="58"
            width="124"
            height="124"
            rx="8"
            transform="rotate(45 120 120)"
            stroke={secondary}
            strokeWidth="1.8"
          />
          <text
            x="120"
            y="112"
            textAnchor="middle"
            fill={primary}
            fontSize="16"
            fontWeight="bold"
            fontFamily="Cairo, sans-serif"
          >
            المذكرة الوزارية
          </text>
          <text
            x="120"
            y="138"
            textAnchor="middle"
            fill={secondary}
            fontSize="24"
            fontWeight="bold"
            fontFamily="IBM Plex Mono, monospace"
          >
            142-08
          </text>
        </svg>
      )}

      {watermark === 'geometric-rosette' && (
        <svg
          width="340"
          height="340"
          viewBox="0 0 240 240"
          fill="none"
          className="opacity-[0.036]"
        >
          {[0, 22.5, 45, 67.5].map((deg) => (
            <rect
              key={deg}
              x="54"
              y="54"
              width="132"
              height="132"
              transform={`rotate(${deg} 120 120)`}
              stroke={deg % 45 === 0 ? primary : secondary}
              strokeWidth="1.8"
            />
          ))}
          <circle cx="120" cy="120" r="56" stroke={primary} strokeWidth="1.8" />
          <circle cx="120" cy="120" r="28" stroke={secondary} strokeWidth="1.5" />
          <circle cx="120" cy="120" r="10" stroke={primary} strokeWidth="2" />
        </svg>
      )}
    </div>
  );
};

/**
 * Corner Ornaments Renderer for Inner Frame
 */
const InnerCornerOrnaments: React.FC<{
  primary: string;
  secondary: string;
  ornamentMode: ReportFrameCornerOrnament;
  weightScale: number;
}> = ({ primary, secondary, ornamentMode, weightScale }) => {
  if (ornamentMode === 'minimal') return null;

  if (ornamentMode === 'moroccan-star') {
    return (
      <>
        <span className="pointer-events-none absolute -top-[5px] -right-[5px] z-10 bg-white p-[0.5px]">
          <MoroccanStarOrnamentSvg primary={primary} secondary={secondary} size={11} />
        </span>
        <span className="pointer-events-none absolute -top-[5px] -left-[5px] z-10 bg-white p-[0.5px]">
          <MoroccanStarOrnamentSvg primary={primary} secondary={secondary} size={11} />
        </span>
        <span className="pointer-events-none absolute -bottom-[5px] -right-[5px] z-10 bg-white p-[0.5px]">
          <MoroccanStarOrnamentSvg primary={primary} secondary={secondary} size={11} />
        </span>
        <span className="pointer-events-none absolute -bottom-[5px] -left-[5px] z-10 bg-white p-[0.5px]">
          <MoroccanStarOrnamentSvg primary={primary} secondary={secondary} size={11} />
        </span>
      </>
    );
  }

  const cornerStroke = `${(2 * weightScale).toFixed(2)}px solid ${secondary}`;
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-3 w-3"
        style={{
          borderTop: cornerStroke,
          borderRight: cornerStroke,
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-3 w-3"
        style={{
          borderTop: cornerStroke,
          borderLeft: cornerStroke,
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-3 w-3"
        style={{
          borderBottom: cornerStroke,
          borderRight: cornerStroke,
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-3 w-3"
        style={{
          borderBottom: cornerStroke,
          borderLeft: cornerStroke,
        }}
      />
    </>
  );
};

interface ReportSheetFrameProps {
  styleConfig: TemplateStyleConfig;
  dir?: 'rtl' | 'ltr';
  className?: string;
  innerPaddingClass?: string;
  sheetRef?: React.Ref<HTMLElement>;
  children: React.ReactNode;
}

/**
 * Architectural A4 Print-Safe Frame (210mm x 296mm).
 * Keeps a strict 4.2mm outer safe margin around the entire perimeter and 2.8mm–4.2mm
 * inner content padding so physical printers, PDF exporters, and Word documents never clip borders.
 */
export const ReportSheetFrame: React.FC<ReportSheetFrameProps> = ({
  styleConfig,
  dir = 'rtl',
  className = '',
  innerPaddingClass = 'p-[4.2mm]',
  sheetRef,
  children,
}) => {
  const accent = styleConfig.accentColor || '#1e3a8a';
  const secondary = styleConfig.secondaryAccent || '#0f766e';
  const frameStyle = resolveReportFrameStyle(styleConfig);
  const weightScale = resolveFrameThicknessScale(styleConfig.frameThickness);
  const defaultOrnament: ReportFrameCornerOrnament =
    frameStyle === 'moroccan-arabesque' ? 'moroccan-star' : 'geometric';
  const ornamentMode: ReportFrameCornerOrnament =
    styleConfig.frameCornerOrnament || defaultOrnament;
  const showKeystone = styleConfig.frameKeystoneCrest !== false;
  const watermark = styleConfig.frameWatermark || 'none';

  if (frameStyle === 'none') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet relative mx-auto flex w-[210mm] flex-col justify-between overflow-hidden bg-white p-[7.5mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <ReportSheetWatermarkOverlay
          watermark={watermark}
          primary={accent}
          secondary={secondary}
        />
        <div className="relative z-10 flex flex-1 min-h-0 flex-col justify-between">
          {children}
        </div>
      </article>
    );
  }

  // 1. Academic geometric slim frame with top & bottom dual-tone bands and inner hairline guides
  if (frameStyle === 'top-bottom-bands') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet relative mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div
          className="relative flex flex-1 min-h-0 flex-col justify-between overflow-hidden rounded-[2px]"
          style={{
            borderLeft: `${(1 * weightScale).toFixed(2)}px solid ${accent}48`,
            borderRight: `${(1 * weightScale).toFixed(2)}px solid ${accent}48`,
          }}
        >
          <ReportSheetWatermarkOverlay
            watermark={watermark}
            primary={accent}
            secondary={secondary}
          />
          <div className="shrink-0">
            <div
              style={{
                height: `${(3 * weightScale).toFixed(2)}px`,
                background: `linear-gradient(90deg, ${accent} 0%, ${secondary} 50%, ${accent} 100%)`,
              }}
            />
            <div
              className="mt-[1.5px] h-[0.75px] w-full"
              style={{ backgroundColor: `${accent}48` }}
            />
          </div>

          <div
            className={`relative z-10 flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
          >
            {children}
          </div>

          <div className="shrink-0">
            <div
              className="mb-[1.5px] h-[0.75px] w-full"
              style={{ backgroundColor: `${secondary}48` }}
            />
            <div
              style={{
                height: `${(2.5 * weightScale).toFixed(2)}px`,
                background: `linear-gradient(90deg, ${secondary} 0%, ${accent} 50%, ${secondary} 100%)`,
              }}
            />
          </div>
        </div>
      </article>
    );
  }

  // 2. Classic administrative double border with inner hairline guide and corner joinery squares
  if (frameStyle === 'classic-double') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet relative mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div
          className="relative flex flex-1 min-h-0 flex-col p-[2px]"
          style={{
            border: `${(3.8 * weightScale).toFixed(2)}px double ${accent}`,
          }}
        >
          <ReportSheetWatermarkOverlay
            watermark={watermark}
            primary={accent}
            secondary={secondary}
          />
          {showKeystone && (
            <FrameKeystoneCrest
              primary={accent}
              secondary={secondary}
              ornamentMode={ornamentMode}
            />
          )}
          <div
            className={`relative z-10 flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
            style={{
              border: `${(0.85 * weightScale).toFixed(2)}px solid ${accent}48`,
            }}
          >
            {ornamentMode === 'moroccan-star' ? (
              <InnerCornerOrnaments
                primary={accent}
                secondary={secondary}
                ornamentMode="moroccan-star"
                weightScale={weightScale}
              />
            ) : ornamentMode === 'geometric' ? (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[2px] right-[2px] h-1.5 w-1.5"
                  style={{ border: `1px solid ${accent}85` }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[2px] left-[2px] h-1.5 w-1.5"
                  style={{ border: `1px solid ${accent}85` }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[2px] right-[2px] h-1.5 w-1.5"
                  style={{ border: `1px solid ${accent}85` }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[2px] left-[2px] h-1.5 w-1.5"
                  style={{ border: `1px solid ${accent}85` }}
                />
              </>
            ) : null}

            {children}
          </div>
        </div>
      </article>
    );
  }

  // 3. Royal architectural corner brackets with diamond studs and dual-layer hairline border
  if (frameStyle === 'royal-corners') {
    const bracketStroke = `${(2.5 * weightScale).toFixed(2)}px solid ${accent}`;
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet relative mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div className="relative flex flex-1 min-h-0 flex-col p-[1.5px]">
          <div
            className="relative flex flex-1 min-h-0 flex-col p-[2.5px]"
            style={{
              border: `${(1.35 * weightScale).toFixed(2)}px solid ${accent}85`,
            }}
          >
            <ReportSheetWatermarkOverlay
              watermark={watermark}
              primary={accent}
              secondary={secondary}
            />
            {showKeystone && (
              <FrameKeystoneCrest
                primary={accent}
                secondary={secondary}
                ornamentMode={ornamentMode}
              />
            )}

            {/* Outer Architectural Corner Brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-4.5 w-4.5"
              style={{
                borderTop: bracketStroke,
                borderRight: bracketStroke,
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-4.5 w-4.5"
              style={{
                borderTop: bracketStroke,
                borderLeft: bracketStroke,
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 h-4.5 w-4.5"
              style={{
                borderBottom: bracketStroke,
                borderRight: bracketStroke,
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-4.5 w-4.5"
              style={{
                borderBottom: bracketStroke,
                borderLeft: bracketStroke,
              }}
            />

            {/* Corner Ornaments (Diamond studs or 8-point Moroccan Stars) */}
            {ornamentMode !== 'minimal' && (
              <>
                <span className="pointer-events-none absolute top-[3.5px] right-[3.5px] z-10">
                  {ornamentMode === 'moroccan-star' ? (
                    <MoroccanStarOrnamentSvg primary={accent} secondary={secondary} size={10} />
                  ) : (
                    <span
                      className="block h-1.5 w-1.5 rotate-45"
                      style={{ backgroundColor: secondary }}
                    />
                  )}
                </span>
                <span className="pointer-events-none absolute top-[3.5px] left-[3.5px] z-10">
                  {ornamentMode === 'moroccan-star' ? (
                    <MoroccanStarOrnamentSvg primary={accent} secondary={secondary} size={10} />
                  ) : (
                    <span
                      className="block h-1.5 w-1.5 rotate-45"
                      style={{ backgroundColor: secondary }}
                    />
                  )}
                </span>
                <span className="pointer-events-none absolute bottom-[3.5px] right-[3.5px] z-10">
                  {ornamentMode === 'moroccan-star' ? (
                    <MoroccanStarOrnamentSvg primary={accent} secondary={secondary} size={10} />
                  ) : (
                    <span
                      className="block h-1.5 w-1.5 rotate-45"
                      style={{ backgroundColor: secondary }}
                    />
                  )}
                </span>
                <span className="pointer-events-none absolute bottom-[3.5px] left-[3.5px] z-10">
                  {ornamentMode === 'moroccan-star' ? (
                    <MoroccanStarOrnamentSvg primary={accent} secondary={secondary} size={10} />
                  ) : (
                    <span
                      className="block h-1.5 w-1.5 rotate-45"
                      style={{ backgroundColor: secondary }}
                    />
                  )}
                </span>
              </>
            )}

            <div
              className={`relative z-10 flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
              style={{
                border: `${(0.85 * weightScale).toFixed(2)}px solid ${secondary}60`,
              }}
            >
              {children}
            </div>
          </div>
        </div>
      </article>
    );
  }

  // 4. Moroccan Arabesque Zellige Frame ('moroccan-arabesque') — Authentic 8-Point Stars & Stepped Corner Medallions
  if (frameStyle === 'moroccan-arabesque') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet relative mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div
          className="relative flex flex-1 min-h-0 flex-col rounded-[2px] p-[3px]"
          style={{
            border: `${(1.7 * weightScale).toFixed(2)}px solid ${accent}`,
            backgroundColor: `${accent}03`,
          }}
        >
          <ReportSheetWatermarkOverlay
            watermark={watermark}
            primary={accent}
            secondary={secondary}
          />
          {showKeystone && (
            <FrameKeystoneCrest
              primary={accent}
              secondary={secondary}
              ornamentMode="moroccan-star"
            />
          )}

          {/* Left & Right Midpoint Star Medallions */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-[5px] z-10 -translate-y-1/2 bg-white py-1"
          >
            <MoroccanStarOrnamentSvg primary={accent} secondary={secondary} size={10} />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -left-[5px] z-10 -translate-y-1/2 bg-white py-1"
          >
            <MoroccanStarOrnamentSvg primary={accent} secondary={secondary} size={10} />
          </span>

          {/* Top & Bottom Patterned Zellige Micro-Ribbons */}
          <div
            className="mb-[2.5px] h-[2.5px] w-full shrink-0"
            style={{
              background: `repeating-linear-gradient(90deg, ${accent} 0px, ${accent} 10px, ${secondary} 10px, ${secondary} 20px)`,
            }}
          />

          <div
            className={`relative z-10 flex flex-1 min-h-0 flex-col justify-between bg-white ${innerPaddingClass}`}
            style={{
              border: `${(1 * weightScale).toFixed(2)}px solid ${secondary}70`,
            }}
          >
            <InnerCornerOrnaments
              primary={accent}
              secondary={secondary}
              ornamentMode={ornamentMode === 'minimal' ? 'minimal' : 'moroccan-star'}
              weightScale={weightScale}
            />
            {children}
          </div>

          <div
            className="mt-[2.5px] h-[2px] w-full shrink-0"
            style={{
              background: `repeating-linear-gradient(90deg, ${secondary} 0px, ${secondary} 10px, ${accent} 10px, ${accent} 20px)`,
            }}
          />
        </div>
      </article>
    );
  }

  // 5. Official Certificate & Diploma Triple-Layer Frame ('certificate-guilloche')
  if (frameStyle === 'certificate-guilloche') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet relative mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div
          className="relative flex flex-1 min-h-0 flex-col p-[2px]"
          style={{
            border: `${(1.8 * weightScale).toFixed(2)}px solid ${accent}`,
          }}
        >
          <ReportSheetWatermarkOverlay
            watermark={watermark}
            primary={accent}
            secondary={secondary}
          />
          {showKeystone && (
            <FrameKeystoneCrest
              primary={accent}
              secondary={secondary}
              ornamentMode={ornamentMode}
            />
          )}
          {/* Middle Dotted Guilloche Layer */}
          <div
            className="flex flex-1 min-h-0 flex-col p-[2px]"
            style={{
              border: `${(1.2 * weightScale).toFixed(2)}px dotted ${secondary}90`,
            }}
          >
            {/* Inner Solid Hairline Layer */}
            <div
              className={`relative z-10 flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
              style={{
                border: `${(0.85 * weightScale).toFixed(2)}px solid ${accent}65`,
              }}
            >
              <InnerCornerOrnaments
                primary={accent}
                secondary={secondary}
                ornamentMode={ornamentMode}
                weightScale={weightScale}
              />
              {children}
            </div>
          </div>
        </div>
      </article>
    );
  }

  // 6. Architectural Precision Grid Frame with Axis Calibration Ticks ('architectural-grid')
  if (frameStyle === 'architectural-grid') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet relative mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div
          className="relative flex flex-1 min-h-0 flex-col p-[2.5px]"
          style={{
            border: `${(1.4 * weightScale).toFixed(2)}px solid ${accent}`,
          }}
        >
          <ReportSheetWatermarkOverlay
            watermark={watermark}
            primary={accent}
            secondary={secondary}
          />

          {/* Top, Bottom, Left, Right Architectural Calibration Ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/4 h-[3px] w-[1px]"
            style={{ backgroundColor: accent }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-[4px] w-[1.5px] -translate-x-1/2"
            style={{ backgroundColor: secondary }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-3/4 h-[3px] w-[1px]"
            style={{ backgroundColor: accent }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/4 h-[3px] w-[1px]"
            style={{ backgroundColor: accent }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 h-[4px] w-[1.5px] -translate-x-1/2"
            style={{ backgroundColor: secondary }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-3/4 h-[3px] w-[1px]"
            style={{ backgroundColor: accent }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/4 right-0 h-[1px] w-[3px]"
            style={{ backgroundColor: accent }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-0 h-[1.5px] w-[4px] -translate-y-1/2"
            style={{ backgroundColor: secondary }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3/4 right-0 h-[1px] w-[3px]"
            style={{ backgroundColor: accent }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/4 left-0 h-[1px] w-[3px]"
            style={{ backgroundColor: accent }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-0 h-[1.5px] w-[4px] -translate-y-1/2"
            style={{ backgroundColor: secondary }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3/4 left-0 h-[1px] w-[3px]"
            style={{ backgroundColor: accent }}
          />

          <div
            className={`relative z-10 flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
            style={{
              border: `${(0.8 * weightScale).toFixed(2)}px solid ${accent}50`,
            }}
          >
            <InnerCornerOrnaments
              primary={accent}
              secondary={secondary}
              ornamentMode={ornamentMode}
              weightScale={weightScale}
            />
            {children}
          </div>
        </div>
      </article>
    );
  }

  // 7. Default: 'double-inset' — Official Ministerial Double Frame with Dual-Tone Ribbons & Inner Corner Ornaments
  return (
    <article
      ref={sheetRef}
      dir={dir}
      className={`report-sheet relative mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
    >
      <div
        className="relative flex flex-1 min-h-0 flex-col rounded-[2px] p-[2.5px]"
        style={{
          border: `${(1.6 * weightScale).toFixed(2)}px solid ${accent}`,
        }}
      >
        <ReportSheetWatermarkOverlay
          watermark={watermark}
          primary={accent}
          secondary={secondary}
        />
        {showKeystone && (
          <FrameKeystoneCrest
            primary={accent}
            secondary={secondary}
            ornamentMode={ornamentMode}
          />
        )}

        <div
          className="mb-[2px] w-full shrink-0"
          style={{
            height: `${(2.5 * weightScale).toFixed(2)}px`,
            background: `linear-gradient(90deg, ${accent} 0%, ${secondary} 50%, ${accent} 100%)`,
          }}
        />
        <div
          className={`relative z-10 flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
          style={{
            border: `${(0.9 * weightScale).toFixed(2)}px solid ${accent}60`,
          }}
        >
          <InnerCornerOrnaments
            primary={accent}
            secondary={secondary}
            ornamentMode={ornamentMode}
            weightScale={weightScale}
          />
          {children}
        </div>
        <div
          className="mt-[2px] w-full shrink-0"
          style={{
            height: `${(1.75 * weightScale).toFixed(2)}px`,
            background: `linear-gradient(90deg, ${secondary} 0%, ${accent} 50%, ${secondary} 100%)`,
          }}
        />
      </div>
    </article>
  );
};
