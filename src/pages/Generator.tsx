import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { generateGrill, type GrillConfig } from '../lib/grill';

type Shape = GrillConfig['shape'];

const DEFAULT_CONFIG: GrillConfig = {
  width: 140,
  height: 140,
  numRays: 40,
  dotsPerRay: 10,
  minDotRadius: 0.6,
  maxDotRadius: 1.8,
  innerRadius: 25,
  outerRadius: 78,
  innerOval: 0,
  spiral: -5,
  shape: 'oval',
};

function DimensionInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(String(value));
  }, [value, focused]);

  const commit = () => {
    const parsed = parseFloat(draft);
    if (!isNaN(parsed) && parsed >= 10) {
      onChange(Math.min(parsed, 500));
    } else {
      setDraft(String(value));
    }
  };

  return (
    <div className="dimension-input">
      <label>{label}</label>
      <input
        type="text"
        inputMode="numeric"
        value={draft}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          commit();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
        }}
        onChange={(e) => setDraft(e.target.value)}
      />
    </div>
  );
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
  unit = '',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  return (
    <div className="slider-control">
      <div className="slider-header">
        <label>{label}</label>
        <span className="slider-value">
          {Number.isInteger(step) ? value : value.toFixed(1)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="toggle-control">
      <label>{label}</label>
      <label className="toggle-switch">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="toggle-track" />
      </label>
    </div>
  );
}

export default function Generator() {
  const [config, setConfig] = useState<GrillConfig>(DEFAULT_CONFIG);
  const [showBoundary, setShowBoundary] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);

  const update = useCallback(
    <K extends keyof GrillConfig>(key: K, value: GrillConfig[K]) => {
      setConfig((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const circles = useMemo(() => generateGrill(config), [config]);

  const handleDownload = useCallback(() => {
    if (!svgRef.current) return;

    const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', `${config.width}mm`);
    clone.setAttribute('height', `${config.height}mm`);

    const serializer = new XMLSerializer();
    const svgString =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      serializer.serializeToString(clone);

    const blob = new Blob([svgString], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `speaker-grill-${config.width}x${config.height}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [config.width, config.height]);

  const boundaryElement = useMemo(() => {
    if (!showBoundary) return null;
    const { width, height, shape } = config;
    const cx = width / 2;
    const cy = height / 2;

    switch (shape) {
      case 'oval':
        return (
          <ellipse
            cx={cx}
            cy={cy}
            rx={width / 2}
            ry={height / 2}
            fill="none"
            stroke="#000"
            strokeWidth={0.5}
          />
        );
      case 'rectangle':
        return (
          <rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill="none"
            stroke="#000"
            strokeWidth={0.5}
          />
        );
    }
  }, [config, showBoundary]);

  return (
    <div className="generator">
      <aside className="controls-panel">
        <div className="control-section">
          <div className="control-section-title">Dimensions</div>
          <div className="dimension-row">
            <DimensionInput
              label="Width"
              value={config.width}
              onChange={(v) => update('width', v)}
            />
            <span className="dimension-x">&times;</span>
            <DimensionInput
              label="Height"
              value={config.height}
              onChange={(v) => update('height', v)}
            />
            <span className="dimension-x">mm</span>
          </div>
        </div>

        <div className="control-section">
          <div className="control-section-title">Boundary</div>
          <div className="shape-selector">
            {(['oval', 'rectangle'] as Shape[]).map((s) => (
              <button
                key={s}
                className={`shape-btn ${config.shape === s ? 'active' : ''}`}
                onClick={() => update('shape', s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="control-separator" />

        <div className="control-section">
          <div className="control-section-title">Pattern</div>
          <SliderControl
            label="Rays"
            value={config.numRays}
            min={4}
            max={100}
            step={1}
            onChange={(v) => update('numRays', v)}
          />
          <SliderControl
            label="Dots per ray"
            value={config.dotsPerRay}
            min={2}
            max={30}
            step={1}
            onChange={(v) => update('dotsPerRay', v)}
          />
        </div>

        <div className="control-section">
          <div className="control-section-title">Dot Size</div>
          <SliderControl
            label="Min radius"
            value={config.minDotRadius}
            min={0.3}
            max={5}
            step={0.1}
            unit=" mm"
            onChange={(v) => update('minDotRadius', v)}
          />
          <SliderControl
            label="Max radius"
            value={config.maxDotRadius}
            min={0.5}
            max={10}
            step={0.1}
            unit=" mm"
            onChange={(v) => update('maxDotRadius', v)}
          />
        </div>

        <div className="control-section">
          <div className="control-section-title">Zone</div>
          <SliderControl
            label="Inner radius"
            value={config.innerRadius}
            min={0}
            max={60}
            step={1}
            unit="%"
            onChange={(v) => update('innerRadius', v)}
          />
          <SliderControl
            label="Outer radius"
            value={config.outerRadius}
            min={40}
            max={100}
            step={1}
            unit="%"
            onChange={(v) => update('outerRadius', v)}
          />
          <SliderControl
            label="Inner oval blend"
            value={config.innerOval}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={(v) => update('innerOval', v)}
          />
        </div>

        <div className="control-section">
          <div className="control-section-title">Spiral</div>
          <SliderControl
            label="Twist"
            value={config.spiral}
            min={-45}
            max={45}
            step={1}
            unit="°"
            onChange={(v) => update('spiral', v)}
          />
        </div>

        <div className="control-separator" />

        <div className="control-section">
          <Toggle
            label="Show boundary"
            checked={showBoundary}
            onChange={setShowBoundary}
          />
        </div>
      </aside>

      <div className="preview-panel">
        <div className="preview-container">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${config.width} ${config.height}`}
            width={`${config.width}mm`}
            height={`${config.height}mm`}
            style={{ background: '#fff' }}
          >
            {boundaryElement}
            {circles.map((c, i) => (
              <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill="#000" />
            ))}
          </svg>
        </div>
        <div className="preview-actions">
          <button className="btn-download" onClick={handleDownload}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M8 2v8m0 0L5 7.5m3 2.5l3-2.5M3 12h10" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Download SVG
          </button>
          <span className="preview-info">
            {config.width} &times; {config.height} mm &middot; {circles.length} holes
          </span>
        </div>
      </div>
    </div>
  );
}
