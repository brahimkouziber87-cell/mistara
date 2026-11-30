import React, { useMemo, useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { resolveBracketDisplayColor, resolveThemeChartPalette } from '../data/presets';
import { translateBracketAppreciation } from '../data/reportI18n';
import {
  ComputedStats,
  MassarMetadata,
  ReportLanguage,
  StudentRecord,
  TemplateStyleConfig,
} from '../types/report';

interface BracketDistributionChartsPanelProps {
  students: StudentRecord[];
  stats: ComputedStats;
  metadata: MassarMetadata;
  passThreshold: number;
  excellenceThreshold: number;
  styleConfig?: TemplateStyleConfig;
  reportLanguage?: ReportLanguage;
}

type MetricUnit = 'count' | 'percentage';

interface BracketBarDatum {
  id: string;
  shortName: string;
  fullName: string;
  rangeLabel: string;
  count: number;
  percentage: number;
  value: number;
  color: string;
  students: StudentRecord[];
}

interface TierBarDatum {
  id: string;
  label: string;
  sublabel: string;
  count: number;
  percentage: number;
  value: number;
  color: string;
  students: StudentRecord[];
}

interface CustomBarTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: BracketBarDatum | TierBarDatum;
  }>;
  lang: ReportLanguage;
}

const DistributionTooltip: React.FC<CustomBarTooltipProps> = ({ active, payload, lang }) => {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  const title = 'fullName' in item ? item.fullName : item.label;
  const sub = 'rangeLabel' in item ? item.rangeLabel : item.sublabel;
  const previewNames = item.students
    .slice(0, 4)
    .map((s) => `${s.fullName} (${(s.score ?? 0).toFixed(2)})`);
  const remaining = Math.max(0, item.students.length - previewNames.length);

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="max-w-[270px] rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs shadow-md"
    >
      <div className="flex items-center gap-2 font-bold text-slate-900">
        <span
          className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
          style={{ backgroundColor: item.color }}
        />
        <span>{title}</span>
      </div>
      {sub && (
        <div className="mt-0.5 font-mono text-[11px] text-slate-500" dir="ltr">
          {sub}
        </div>
      )}
      <div className="mt-1.5 flex items-center gap-3 border-t border-slate-100 pt-1.5 font-mono text-[11px] tabular-nums text-slate-700">
        <span>
          {lang === 'fr' ? 'Effectif :' : lang === 'en' ? 'Count:' : 'العدد:'}{' '}
          <strong className="text-slate-900">{item.count}</strong>
        </span>
        <span>
          {lang === 'fr' ? 'Part :' : lang === 'en' ? 'Share:' : 'النسبة:'}{' '}
          <strong className="text-slate-900">{item.percentage.toFixed(1)}%</strong>
        </span>
      </div>
      {previewNames.length > 0 && (
        <div className="mt-1.5 border-t border-slate-100 pt-1.5 text-[10.5px] leading-relaxed text-slate-600">
          {previewNames.join(' · ')}
          {remaining > 0 ? ` (+${remaining})` : ''}
        </div>
      )}
    </div>
  );
};

export const BracketDistributionChartsPanel: React.FC<BracketDistributionChartsPanelProps> = ({
  students,
  stats,
  metadata,
  passThreshold,
  excellenceThreshold,
  styleConfig,
  reportLanguage = 'ar',
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [metricUnit, setMetricUnit] = useState<MetricUnit>('count');
  const [selectedBucketId, setSelectedBucketId] = useState<string | null>(null);

  const palette = resolveThemeChartPalette(styleConfig);
  const accentColor = styleConfig?.accentColor || '#0f766e';
  const secondaryAccent = styleConfig?.secondaryAccent || '#1e3a8a';

  const presentStudents = useMemo(
    () =>
      students
        .filter((s) => !s.isAbsent && s.score !== null)
        .sort((a, b) => (b.score ?? 0) - (a.score ?? 0)),
    [students]
  );

  const presentCount = presentStudents.length;
  const pctOfPresent = (n: number) => (presentCount > 0 ? (n / presentCount) * 100 : 0);

  // Chart 1 data: exact defined template brackets
  const bracketChartData = useMemo<BracketBarDatum[]>(() => {
    return stats.bracketsBreakdown.map((item, idx) => {
      const localizedName = translateBracketAppreciation(
        item.bracket.appreciation,
        reportLanguage
      );
      const compactName =
        localizedName.length > 18 ? `${localizedName.slice(0, 17)}…` : localizedName;
      const pct = presentCount > 0 ? (item.count / presentCount) * 100 : 0;
      return {
        id: item.bracket.id,
        shortName: compactName,
        fullName: localizedName,
        rangeLabel: item.bracket.label,
        count: item.count,
        percentage: pct,
        value: metricUnit === 'count' ? item.count : Number(pct.toFixed(1)),
        color: resolveBracketDisplayColor(item.bracket, idx, styleConfig),
        students: item.students,
      };
    });
  }, [stats.bracketsBreakdown, reportLanguage, presentCount, metricUnit, styleConfig]);

  // Pedagogical tier buckets (above class avg, excellent, good, acceptable, below pass)
  const tierComputation = useMemo(() => {
    const midThreshold = Math.min(passThreshold + 2, excellenceThreshold);
    const hasDistinctGoodBand = excellenceThreshold > midThreshold + 0.01;

    const aboveClassAvg = presentStudents.filter((s) => (s.score ?? 0) >= stats.average);
    const excellentTier = presentStudents.filter(
      (s) => (s.score ?? 0) >= excellenceThreshold
    );
    const goodTier = hasDistinctGoodBand
      ? presentStudents.filter(
          (s) => (s.score ?? 0) >= midThreshold && (s.score ?? 0) < excellenceThreshold
        )
      : [];
    const acceptableTier = presentStudents.filter(
      (s) =>
        (s.score ?? 0) >= passThreshold &&
        (s.score ?? 0) < (hasDistinctGoodBand ? midThreshold : excellenceThreshold)
    );
    const middlePassedTier = presentStudents.filter(
      (s) => (s.score ?? 0) >= passThreshold && (s.score ?? 0) < excellenceThreshold
    );
    const belowPassTier = presentStudents.filter((s) => (s.score ?? 0) < passThreshold);

    const isFr = reportLanguage === 'fr';
    const isEn = reportLanguage === 'en';

    const tiers: TierBarDatum[] = [
      {
        id: 'tier-above-avg',
        label: isFr
          ? 'Au-dessus de la moy.'
          : isEn
          ? 'Above Class Avg'
          : 'فوق المعدل العام',
        sublabel: `≥ ${stats.average.toFixed(2)}/20`,
        count: aboveClassAvg.length,
        percentage: pctOfPresent(aboveClassAvg.length),
        value:
          metricUnit === 'count'
            ? aboveClassAvg.length
            : Number(pctOfPresent(aboveClassAvg.length).toFixed(1)),
        color: secondaryAccent,
        students: aboveClassAvg,
      },
      {
        id: 'tier-excellent',
        label: isFr ? 'Excellent / Très Bien' : isEn ? 'Excellent' : 'ممتاز / متفوق',
        sublabel: `≥ ${excellenceThreshold}/20`,
        count: excellentTier.length,
        percentage: pctOfPresent(excellentTier.length),
        value:
          metricUnit === 'count'
            ? excellentTier.length
            : Number(pctOfPresent(excellentTier.length).toFixed(1)),
        color: palette[4] || '#16a34a',
        students: excellentTier,
      },
    ];

    if (hasDistinctGoodBand) {
      tiers.push({
        id: 'tier-good',
        label: isFr ? 'Bien / Assez Bien' : isEn ? 'Good / Fairly Good' : 'حسن / مستحسن',
        sublabel: `[${midThreshold} – ${excellenceThreshold}[`,
        count: goodTier.length,
        percentage: pctOfPresent(goodTier.length),
        value:
          metricUnit === 'count'
            ? goodTier.length
            : Number(pctOfPresent(goodTier.length).toFixed(1)),
        color: palette[3] || '#0d9488',
        students: goodTier,
      });
    }

    tiers.push({
      id: 'tier-acceptable',
      label: isFr ? 'Passable' : isEn ? 'Acceptable / Passable' : 'مقبول',
      sublabel: `[${passThreshold} – ${hasDistinctGoodBand ? midThreshold : excellenceThreshold}[`,
      count: acceptableTier.length,
      percentage: pctOfPresent(acceptableTier.length),
      value:
        metricUnit === 'count'
          ? acceptableTier.length
          : Number(pctOfPresent(acceptableTier.length).toFixed(1)),
      color: palette[2] || accentColor,
      students: acceptableTier,
    });

    tiers.push({
      id: 'tier-below',
      label: isFr
        ? 'En dessous du seuil'
        : isEn
        ? 'Needs Remediation'
        : 'دون المعدل (دعم)',
      sublabel: `< ${passThreshold}/20`,
      count: belowPassTier.length,
      percentage: pctOfPresent(belowPassTier.length),
      value:
        metricUnit === 'count'
          ? belowPassTier.length
          : Number(pctOfPresent(belowPassTier.length).toFixed(1)),
      color: palette[0] || '#dc2626',
      students: belowPassTier,
    });

    return {
      aboveClassAvg,
      excellentTier,
      middlePassedTier,
      acceptableTier,
      belowPassTier,
      tiers,
    };
  }, [
    presentStudents,
    stats.average,
    passThreshold,
    excellenceThreshold,
    reportLanguage,
    metricUnit,
    palette,
    accentColor,
    secondaryAccent,
  ]);

  const activeInspectionBucket = useMemo(() => {
    const allBuckets = [
      ...bracketChartData.map((b) => ({
        id: b.id,
        title: `${b.fullName} (${b.rangeLabel})`,
        color: b.color,
        students: b.students,
        percentage: b.percentage,
      })),
      ...tierComputation.tiers.map((t) => ({
        id: t.id,
        title: `${t.label} (${t.sublabel})`,
        color: t.color,
        students: t.students,
        percentage: t.percentage,
      })),
    ];

    if (selectedBucketId) {
      const found = allBuckets.find((b) => b.id === selectedBucketId);
      if (found) return found;
    }
    return allBuckets[allBuckets.length - 1] || null;
  }, [bracketChartData, tierComputation.tiers, selectedBucketId]);

  const isFr = reportLanguage === 'fr';
  const isEn = reportLanguage === 'en';

  return (
    <section
      aria-label="توزيع درجات التلاميذ حسب الفئات ومستويات التحصيل"
      className="no-print rounded-xl border border-slate-200 bg-white"
    >
      {/* Panel Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {isFr
                ? 'Répartition détaillée des notes par tranches et paliers de maîtrise'
                : isEn
                ? 'Detailed Score Distribution by Brackets & Performance Tiers'
                : 'توزيع الدرجات حسب الفئات المحددة ومستويات الأداء التربوي'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              <span>{metadata.className ? `القسم ${metadata.className}` : 'القسم الحالي'}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">
                {presentCount} حاضراً
              </span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">
                المعدل العام {stats.average.toFixed(2)}/20
              </span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">
                عتبة التميز {excellenceThreshold}/20
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            role="group"
            aria-label="وحدة العرض البياني"
          >
            <button
              type="button"
              onClick={() => setMetricUnit('count')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metricUnit === 'count'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              عدد التلاميذ
            </button>
            <button
              type="button"
              onClick={() => setMetricUnit('percentage')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metricUnit === 'percentage'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              النسبة المئوية (%)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                طي التوزيع البياني
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                عرض التوزيع البياني
              </>
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div>
          {/* 4-Column Unboxed Summary KPI Strip */}
          <div className="grid grid-cols-2 divide-y divide-slate-200 border-b border-slate-200 sm:grid-cols-4 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
            <div className="px-5 py-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                فوق المعدل العام للقسم (≥ {stats.average.toFixed(2)})
              </div>
              <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-lg font-extrabold text-slate-900">
                  {tierComputation.aboveClassAvg.length}
                </span>
                <span className="text-xs font-bold text-teal-700">
                  ({pctOfPresent(tierComputation.aboveClassAvg.length).toFixed(1)}%)
                </span>
              </div>
            </div>

            <div className="px-5 py-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                فئة ممتاز / متفوق (≥ {excellenceThreshold}/20)
              </div>
              <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-lg font-extrabold text-emerald-700">
                  {tierComputation.excellentTier.length}
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  ({pctOfPresent(tierComputation.excellentTier.length).toFixed(1)}%)
                </span>
              </div>
            </div>

            <div className="px-5 py-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                فئة مقبول ومستحسن ({passThreshold} إلى {excellenceThreshold})
              </div>
              <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-lg font-extrabold text-blue-700">
                  {tierComputation.middlePassedTier.length}
                </span>
                <span className="text-xs font-bold text-blue-700">
                  ({pctOfPresent(tierComputation.middlePassedTier.length).toFixed(1)}%)
                </span>
              </div>
            </div>

            <div className="px-5 py-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                دون عتبة النجاح (&lt; {passThreshold}/20)
              </div>
              <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-lg font-extrabold text-amber-700">
                  {tierComputation.belowPassTier.length}
                </span>
                <span className="text-xs font-bold text-amber-700">
                  ({pctOfPresent(tierComputation.belowPassTier.length).toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Dual Recharts Grid */}
          <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-2 lg:divide-y-0 lg:divide-x lg:divide-x-reverse">
            {/* Chart 1: Defined Brackets Vertical BarChart */}
            <div className="p-5">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    توزيع الدرجات حسب الفئات المحددة
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    انقر على أي عمود لعرض لائحة تلاميذ الفئة أسفله
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-600">
                  {bracketChartData.length} فئات
                </span>
              </div>

              <div className="h-[250px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={bracketChartData}
                    margin={{ top: 22, right: 12, left: -12, bottom: 18 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="rangeLabel"
                      tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                      interval={0}
                    />
                    <YAxis
                      allowDecimals={metricUnit === 'percentage'}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      unit={metricUnit === 'percentage' ? '%' : ''}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }}
                      content={<DistributionTooltip lang={reportLanguage} />}
                    />
                    <Bar
                      dataKey="value"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={48}
                      isAnimationActive={false}
                      className="cursor-pointer"
                      onClick={(barData) => {
                        if (barData?.id) {
                          setSelectedBucketId(String(barData.id));
                        }
                      }}
                    >
                      {bracketChartData.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={entry.color}
                          stroke={
                            activeInspectionBucket?.id === entry.id ? '#0f172a' : 'none'
                          }
                          strokeWidth={activeInspectionBucket?.id === entry.id ? 2 : 0}
                        />
                      ))}
                      <LabelList
                        dataKey="value"
                        position="top"
                        formatter={(v) =>
                          metricUnit === 'percentage' ? `${v}%` : `${v}`
                        }
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          fill: '#0f172a',
                          fontFamily: 'ui-monospace, monospace',
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Pedagogical Tiers Horizontal BarChart */}
            <div className="p-5">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    مقارنة فئات الأداء (فوق المتوسط · ممتاز · مقبول · دعم)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    تصنيف إجرائي يبرز الحاصلين على معدلات فوق المتوسط العام ومستوى التميز
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-teal-800">
                  عتبة {passThreshold}/20
                </span>
              </div>

              <div className="h-[250px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={tierComputation.tiers}
                    layout="vertical"
                    margin={{ top: 8, right: 44, left: 10, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis
                      type="number"
                      allowDecimals={metricUnit === 'percentage'}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                      unit={metricUnit === 'percentage' ? '%' : ''}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={132}
                      tick={{ fontSize: 11, fill: '#1e293b', fontWeight: 700 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }}
                      content={<DistributionTooltip lang={reportLanguage} />}
                    />
                    <Bar
                      dataKey="value"
                      radius={[0, 5, 5, 0]}
                      barSize={24}
                      isAnimationActive={false}
                      className="cursor-pointer"
                      onClick={(barData) => {
                        if (barData?.id) {
                          setSelectedBucketId(String(barData.id));
                        }
                      }}
                    >
                      {tierComputation.tiers.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={entry.color}
                          stroke={
                            activeInspectionBucket?.id === entry.id ? '#0f172a' : 'none'
                          }
                          strokeWidth={activeInspectionBucket?.id === entry.id ? 2 : 0}
                        />
                      ))}
                      <LabelList
                        dataKey="value"
                        position="right"
                        formatter={(v) =>
                          metricUnit === 'percentage' ? `${v}%` : `${v}`
                        }
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          fill: '#0f172a',
                          fontFamily: 'ui-monospace, monospace',
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Interactive Student Roster Inspector for Selected Bracket/Tier */}
          {activeInspectionBucket && (
            <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Users className="h-3.5 w-3.5 text-teal-700" />
                  <span>معاينة تلاميذ الفئة المحددة:</span>
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: activeInspectionBucket.color }}
                  />
                  <span>{activeInspectionBucket.title}</span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-600">
                    ({activeInspectionBucket.students.length} تلميذاً ·{' '}
                    {activeInspectionBucket.percentage.toFixed(1)}%)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {bracketChartData.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBucketId(b.id)}
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeInspectionBucket.id === b.id
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {b.rangeLabel} ({b.count})
                    </button>
                  ))}
                </div>
              </div>

              {activeInspectionBucket.students.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {activeInspectionBucket.students.map((st) => (
                    <span
                      key={st.id}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                    >
                      <span>{st.fullName}</span>
                      <span className="font-mono text-[11px] font-bold tabular-nums text-teal-800">
                        {(st.score ?? 0).toFixed(2)}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  لا يوجد تلاميذ ضمن هذه الفئة في النتائج الحالية.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
