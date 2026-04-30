"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Minus, Plus, X } from "lucide-react";

export interface Child {
  id: string;
  age: number;
}

export interface PassengersValue {
  adults: number;
  children: Child[];
  infants: number;
}

interface PassengersPopoverProps {
  value: PassengersValue;
  onChange: (value: PassengersValue) => void;
}

export default function PassengersPopover({ value, onChange }: PassengersPopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const total = value.adults + value.children.length + value.infants;
  const summary =
    total === 1
      ? "1 Passenger"
      : `${total} Passengers`;

  const setAdults = (n: number) =>
    onChange({ ...value, adults: Math.max(1, Math.min(9, n)) });

  const addChild = () => {
    if (value.children.length >= 8) return;
    onChange({
      ...value,
      children: [
        ...value.children,
        { id: Math.random().toString(36).slice(2, 8), age: 8 },
      ],
    });
  };

  const removeChild = (id?: string) => {
    if (value.children.length === 0) return;
    const children = id
      ? value.children.filter((c) => c.id !== id)
      : value.children.slice(0, -1);
    onChange({ ...value, children });
  };

  const setChildAge = (id: string, age: number) => {
    onChange({
      ...value,
      children: value.children.map((c) =>
        c.id === id ? { ...c, age: Math.max(2, Math.min(11, age)) } : c
      ),
    });
  };

  const setInfants = (n: number) =>
    onChange({ ...value, infants: Math.max(0, Math.min(value.adults, n)) });

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 px-2 py-1.5 hover:bg-slate-100 rounded font-medium text-sm cursor-pointer"
      >
        {summary}
        <ChevronDown className="h-3 w-3 text-slate-500" />
      </button>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-1 w-80 rounded-lg border border-slate-200 bg-white shadow-lg p-4">
          <Row
            label="Adults"
            sublabel="18+"
            count={value.adults}
            onMinus={() => setAdults(value.adults - 1)}
            onPlus={() => setAdults(value.adults + 1)}
            minusDisabled={value.adults <= 1}
          />

          <Row
            label="Children"
            sublabel="2 – 11"
            count={value.children.length}
            onMinus={() => removeChild()}
            onPlus={addChild}
            minusDisabled={value.children.length <= 0}
          />

          {value.children.length > 0 && (
            <div className="ml-4 mb-3 space-y-2">
              {value.children.map((child, idx) => (
                <div key={child.id} className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600 w-16">Child {idx + 1}</span>
                  <select
                    value={child.age}
                    onChange={(e) => setChildAge(child.id, parseInt(e.target.value))}
                    className="border border-slate-300 rounded px-2 py-1 text-sm"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 2).map((age) => (
                      <option key={age} value={age}>
                        Age {age}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeChild(child.id)}
                    className="text-slate-400 hover:text-slate-700 ml-auto"
                    title="Remove"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <Row
            label="Infants"
            sublabel="under 2 (on lap)"
            count={value.infants}
            onMinus={() => setInfants(value.infants - 1)}
            onPlus={() => setInfants(value.infants + 1)}
            minusDisabled={value.infants <= 0}
            plusDisabled={value.infants >= value.adults}
          />

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm px-4 py-1.5 rounded font-medium"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  sublabel,
  count,
  onMinus,
  onPlus,
  minusDisabled,
  plusDisabled,
}: {
  label: string;
  sublabel: string;
  count: number;
  onMinus: () => void;
  onPlus: () => void;
  minusDisabled?: boolean;
  plusDisabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <div className="font-medium text-sm">{label}</div>
        <div className="text-xs text-slate-500">{sublabel}</div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMinus}
          disabled={minusDisabled}
          className="h-7 w-7 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span className="w-6 text-center text-sm font-medium">{count}</span>
        <button
          type="button"
          onClick={onPlus}
          disabled={plusDisabled}
          className="h-7 w-7 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
