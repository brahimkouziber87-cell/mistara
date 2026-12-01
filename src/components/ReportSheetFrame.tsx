import React from 'react';
import { ReportFrameStyle, TemplateStyleConfig } from '../types/report';

export function resolveReportFrameStyle(styleConfig: TemplateStyleConfig): ReportFrameStyle {
  if (styleConfig.frameStyle) {
    return styleConfig.frameStyle;
  }
  if (!styleConfig.showOuterFrame) {
    return 'none';
  }
  return styleConfig.borderStyle === 'official-double' ? 'classic-double' : 'double-inset';
}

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

  if (frameStyle === 'none') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet mx-auto flex w-[210mm] flex-col justify-between overflow-hidden bg-white p-[7.5mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        {children}
      </article>
    );
  }

  // Academic geometric slim frame with top & bottom dual-tone bands inside safe print margins
  if (frameStyle === 'top-bottom-bands') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div
          className="flex flex-1 min-h-0 flex-col justify-between overflow-hidden rounded-[2px]"
          style={{
            borderLeft: `1px solid ${accent}40`,
            borderRight: `1px solid ${accent}40`,
          }}
        >
          <div
            className="h-[3px] w-full shrink-0"
            style={{
              background: `linear-gradient(90deg, ${accent} 0%, ${secondary} 50%, ${accent} 100%)`,
            }}
          />
          <div className={`flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}>
            {children}
          </div>
          <div
            className="h-[2.5px] w-full shrink-0"
            style={{
              background: `linear-gradient(90deg, ${secondary} 0%, ${accent} 50%, ${secondary} 100%)`,
            }}
          />
        </div>
      </article>
    );
  }

  // Classic administrative double border with inner hairline guide
  if (frameStyle === 'classic-double') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div
          className="flex flex-1 min-h-0 flex-col p-[1.5px]"
          style={{
            border: `4px double ${accent}`,
          }}
        >
          <div
            className={`flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
            style={{
              border: `0.75px solid ${accent}38`,
            }}
          >
            {children}
          </div>
        </div>
      </article>
    );
  }

  // Royal architectural corner brackets with diamond studs and dual-layer hairline border
  if (frameStyle === 'royal-corners') {
    return (
      <article
        ref={sheetRef}
        dir={dir}
        className={`report-sheet mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
      >
        <div
          className="relative flex flex-1 min-h-0 flex-col p-[2.5px]"
          style={{
            border: `1.35px solid ${accent}80`,
          }}
        >
          {/* Outer Architectural Corner Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[1.5px] -right-[1.5px] h-4.5 w-4.5"
            style={{
              borderTop: `2.5px solid ${accent}`,
              borderRight: `2.5px solid ${accent}`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[1.5px] -left-[1.5px] h-4.5 w-4.5"
            style={{
              borderTop: `2.5px solid ${accent}`,
              borderLeft: `2.5px solid ${accent}`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[1.5px] -right-[1.5px] h-4.5 w-4.5"
            style={{
              borderBottom: `2.5px solid ${accent}`,
              borderRight: `2.5px solid ${accent}`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[1.5px] -left-[1.5px] h-4.5 w-4.5"
            style={{
              borderBottom: `2.5px solid ${accent}`,
              borderLeft: `2.5px solid ${accent}`,
            }}
          />

          {/* Corner Diamond Accents */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[3.5px] right-[3.5px] h-1.5 w-1.5 rotate-45"
            style={{ backgroundColor: secondary }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[3.5px] left-[3.5px] h-1.5 w-1.5 rotate-45"
            style={{ backgroundColor: secondary }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[3.5px] right-[3.5px] h-1.5 w-1.5 rotate-45"
            style={{ backgroundColor: secondary }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[3.5px] left-[3.5px] h-1.5 w-1.5 rotate-45"
            style={{ backgroundColor: secondary }}
          />

          <div
            className={`flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
            style={{
              border: `0.85px solid ${secondary}55`,
            }}
          >
            {children}
          </div>
        </div>
      </article>
    );
  }

  // Default: 'double-inset' — Official Ministerial Double Frame with Formal Corner Accents & Dual-Tone Top/Bottom Ribbons
  return (
    <article
      ref={sheetRef}
      dir={dir}
      className={`report-sheet mx-auto flex w-[210mm] flex-col overflow-hidden bg-white p-[4.2mm] text-slate-900 shadow-sm print:shadow-none ${className}`}
    >
      <div
        className="relative flex flex-1 min-h-0 flex-col overflow-hidden rounded-[2px] p-[2.5px]"
        style={{
          border: `1.6px solid ${accent}`,
        }}
      >
        {/* Subtle formal corner L-accents */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 h-3 w-3"
          style={{
            borderTop: `2.5px solid ${secondary}`,
            borderRight: `2.5px solid ${secondary}`,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-3 w-3"
          style={{
            borderTop: `2.5px solid ${secondary}`,
            borderLeft: `2.5px solid ${secondary}`,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-3 w-3"
          style={{
            borderBottom: `2.5px solid ${secondary}`,
            borderRight: `2.5px solid ${secondary}`,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-3 w-3"
          style={{
            borderBottom: `2.5px solid ${secondary}`,
            borderLeft: `2.5px solid ${secondary}`,
          }}
        />

        <div
          className="mb-[2px] h-[2.5px] w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, ${accent} 0%, ${secondary} 50%, ${accent} 100%)`,
          }}
        />
        <div
          className={`flex flex-1 min-h-0 flex-col justify-between ${innerPaddingClass}`}
          style={{
            border: `0.85px solid ${accent}55`,
          }}
        >
          {children}
        </div>
        <div
          className="mt-[2px] h-[1.5px] w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, ${secondary} 0%, ${accent} 50%, ${secondary} 100%)`,
          }}
        />
      </div>
    </article>
  );
};
