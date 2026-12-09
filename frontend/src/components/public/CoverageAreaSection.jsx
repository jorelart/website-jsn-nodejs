import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import indonesiaLow from '@amcharts/amcharts5-geodata/indonesiaLow';
import {
  MapPin,
  Network,
  Home,
  Activity,
  ArrowUpRight,
  Radio
} from 'lucide-react';

const normalizeProvinceName = (prov = '') => {
  const clean = prov.trim().toLowerCase();
  if (clean.includes('jakarta')) return 'jakarta raya';
  if (clean.includes('yogyakarta') || clean.includes('jogja')) return 'yogyakarta';
  if (clean.includes('bangka')) return 'kepulauan bangka belitung';
  return clean;
};

const STATUS_STYLE = {
  Active: {
    badge: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/30',
    dot: 'bg-emerald-400'
  },
  Expanding: {
    badge: 'bg-sky-400/20 text-sky-200 border-sky-400/30',
    dot: 'bg-sky-300'
  },
  Planned: {
    badge: 'bg-white/15 text-white border-white/25',
    dot: 'bg-white'
  }
};

const CoverageAreaSection = ({ points = [], onInquireCity }) => {
  const chartDivRef = useRef(null);
  const [selectedPoint, setSelectedPoint] = useState(null);

  useEffect(() => {
    if (points.length > 0 && !selectedPoint) {
      setSelectedPoint(points[0]);
    } else if (
      points.length > 0 &&
      selectedPoint &&
      !points.some((p) => p.id === selectedPoint.id)
    ) {
      setSelectedPoint(points[0]);
    }
  }, [points, selectedPoint]);

  const activeProvinceSet = useMemo(() => {
    return new Set(points.map((p) => normalizeProvinceName(p.province)));
  }, [points]);

  useEffect(() => {
    if (!chartDivRef.current) return undefined;

    const root = am5.Root.new(chartDivRef.current);
    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(
      am5map.MapChart.new(root, {
        panX: 'translateX',
        panY: 'translateY',
        wheelY: 'none',
        projection: am5map.geoMercator(),
        homeGeoPoint: { longitude: 117.5, latitude: -2.2 },
        homeZoomLevel: 1
      })
    );

    const zoomControl = chart.set('zoomControl', am5map.ZoomControl.new(root, {}));
    zoomControl.homeButton.set('visible', true);

    // 1. Indonesia Provinces Polygon Series
    const polygonSeries = chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        geoJSON: indonesiaLow,
        exclude: ['TL', 'MY-12', 'MY-13', 'BN']
      })
    );

    polygonSeries.mapPolygons.template.setAll({
      tooltipText: '{name}',
      interactive: true,
      fill: am5.color(0xe5e7eb),
      stroke: am5.color(0xffffff),
      strokeWidth: 1.2,
      cursorOverStyle: 'pointer'
    });

    // Highlight active provinces in corporate blue tint (#BAE0FD)
    polygonSeries.mapPolygons.template.adapters.add('fill', (fill, target) => {
      const featureName = target.dataItem?.dataContext?.name || '';
      if (activeProvinceSet.has(normalizeProvinceName(featureName))) {
        return am5.color(0xbae0fd);
      }
      return fill;
    });

    polygonSeries.mapPolygons.template.states.create('hover', {
      fill: am5.color(0x7cc7fb)
    });

    polygonSeries.mapPolygons.template.events.on('click', (ev) => {
      const provName = ev.target.dataItem?.dataContext?.name || '';
      const norm = normalizeProvinceName(provName);
      const matchedCity = points.find((pt) => normalizeProvinceName(pt.province) === norm);
      if (matchedCity) {
        setSelectedPoint(matchedCity);
      }
    });

    // 2. Pulsing Corporate Blue POP Coordinate Markers (#1b5ca2 / #227fc0)
    const pointSeries = chart.series.push(am5map.MapPointSeries.new(root, {}));

    pointSeries.bullets.push(() => {
      const container = am5.Container.new(root, {
        cursorOverStyle: 'pointer'
      });

      const pulseCircle = container.children.push(
        am5.Circle.new(root, {
          radius: 8,
          fill: am5.color(0x227fc0),
          fillOpacity: 0.55
        })
      );

      pulseCircle.animate({
        key: 'scale',
        from: 1,
        to: 2.6,
        duration: 1600,
        easing: am5.ease.out(am5.ease.cubic),
        loops: Infinity
      });

      pulseCircle.animate({
        key: 'opacity',
        from: 0.75,
        to: 0,
        duration: 1600,
        easing: am5.ease.out(am5.ease.cubic),
        loops: Infinity
      });

      const mainCircle = container.children.push(
        am5.Circle.new(root, {
          radius: 6.5,
          fill: am5.color(0x1b5ca2),
          stroke: am5.color(0xffffff),
          strokeWidth: 2,
          tooltipY: -6,
          tooltipText:
            "[bold]{city_name}[/] ({province})\nHomepasses: [bold]{homepasses}[/]\nStatus: {status}"
        })
      );

      mainCircle.states.create('hover', {
        scale: 1.35,
        fill: am5.color(0x227fc0)
      });

      mainCircle.events.on('click', (ev) => {
        const ctx = ev.target.dataItem?.dataContext;
        if (ctx?.rawPoint) {
          setSelectedPoint(ctx.rawPoint);
        }
      });

      mainCircle.events.on('pointerover', (ev) => {
        const ctx = ev.target.dataItem?.dataContext;
        if (ctx?.rawPoint) {
          setSelectedPoint(ctx.rawPoint);
        }
      });

      return am5.Bullet.new(root, {
        sprite: container
      });
    });

    pointSeries.data.setAll(
      points.map((pt) => ({
        geometry: {
          type: 'Point',
          coordinates: [Number(pt.longitude), Number(pt.latitude)]
        },
        city_name: pt.city_name,
        province: pt.province,
        homepasses: pt.homepasses,
        status: pt.status,
        rawPoint: pt
      }))
    );

    chart.appear(800, 100);

    return () => {
      root.dispose();
    };
  }, [points, activeProvinceSet]);

  const currentStyle = STATUS_STYLE[selectedPoint?.status] || STATUS_STYLE.Active;

  return (
    <section
      id="coverage"
      className="bg-white py-20 lg:py-24 border-t border-gray-100"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1b5ca2]">
              <Radio className="h-3.5 w-3.5 text-[#227fc0] animate-pulse" />
              <span>OPERATIONAL &amp; COVERAGE AREA</span>
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Nationwide Fiber Backbone &amp; POP Distribution
            </h2>
            <p className="text-base text-gray-600">
              Jelajahi titik Point of Presence (POP), jaringan Metro-Ethernet, dan sebaran homepass aktif kami di berbagai koridor ekonomi utama Indonesia.
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-gray-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#1b5ca2] ring-2 ring-[#227fc0]/40" />
              Active POP / Metro Node
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-brand-200 border border-brand-300" />
              Covered Province
            </span>
          </div>
        </div>

        {/* Map + Interactive POP Detail Card */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          {/* Interactive amCharts 5 Indonesia Map */}
          <div className="lg:col-span-8 rounded-2xl border border-gray-100 bg-gradient-to-b from-brand-50/40 to-gray-50/60 p-3 sm:p-5 shadow-soft flex flex-col justify-between">
            <div
              ref={chartDivRef}
              className="w-full h-[340px] sm:h-[430px] rounded-xl overflow-hidden"
            />

            {/* Quick City Selector Chips */}
            {points.length > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-200/70 flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400 shrink-0 mr-1">
                  POP Nodes:
                </span>
                {points.map((pt) => {
                  const isSelected = selectedPoint?.id === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setSelectedPoint(pt)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-brand-gradient text-white shadow-brand'
                          : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-300 hover:text-[#1b5ca2]'
                      }`}
                    >
                      {pt.city_name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Side Network POP Detail Card with Blue Gradient Theme */}
          <div className="lg:col-span-4">
            {selectedPoint ? (
              <div className="h-full rounded-2xl bg-brand-gradient p-6 sm:p-8 text-white shadow-brand flex flex-col justify-between relative overflow-hidden">
                <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-3xl" />

                <div className="space-y-6 relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-200">
                        <MapPin className="h-3.5 w-3.5" />
                        {selectedPoint.province}
                      </span>
                      <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
                        {selectedPoint.city_name}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${currentStyle.badge}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${currentStyle.dot}`} />
                      {selectedPoint.status}
                    </span>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
                    <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-sky-100">
                        <Home className="h-4 w-4 text-sky-200" />
                        <span>FTTH &amp; Commercial Homepasses</span>
                      </div>
                      <p className="mt-1.5 text-2xl font-extrabold text-white">
                        {selectedPoint.homepasses}
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-sky-100">
                        <Network className="h-4 w-4 text-sky-200" />
                        <span>Backbone Capacity &amp; Ring</span>
                      </div>
                      <p className="mt-1.5 text-base font-extrabold text-white">
                        {selectedPoint.backbone_capacity || '400 Gbps DWDM Ring'}
                      </p>
                    </div>
                  </div>

                  {selectedPoint.description && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                        Regional Infrastructure Profile
                      </span>
                      <p className="text-xs sm:text-sm leading-relaxed text-white/90">
                        {selectedPoint.description}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-[11px] font-mono text-sky-100 pt-1">
                    <Activity className="h-3.5 w-3.5 text-emerald-300" />
                    <span>
                      POP Geo: {Number(selectedPoint.latitude).toFixed(4)}°,{' '}
                      {Number(selectedPoint.longitude).toFixed(4)}°
                    </span>
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-white/20 relative z-10">
                  <button
                    type="button"
                    onClick={() => onInquireCity && onInquireCity('Enterprise')}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 px-6 text-xs sm:text-sm font-extrabold text-[#1b5ca2] shadow-lg transition hover:bg-brand-50 hover:-translate-y-0.5"
                  >
                    <span>Request Connectivity in {selectedPoint.city_name}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full rounded-2xl border border-dashed border-gray-200 p-8 flex items-center justify-center text-center text-sm text-gray-500">
                Pilih titik kota pada peta untuk melihat kapasitas jaringan regional.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CoverageAreaSection;
