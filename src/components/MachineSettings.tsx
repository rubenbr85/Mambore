import type { ReactNode } from "react";
import { IconBlade, IconJar, IconPower, IconSpeed, IconThermometer } from "@/components/icons";
import type { StepDto } from "@/types/recipe";

const SCALE_MAX = 12;

/** Escala de 0 a 12 como la del selector del robot: marcas rellenas hasta el valor. */
function LevelScale({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex h-3 gap-[3px]" aria-hidden="true" title={`${label} ${value} de ${SCALE_MAX}`}>
      {Array.from({ length: SCALE_MAX }, (_, index) => (
        <span key={index} className={`flex-1 rounded-sm ${index < value ? "bg-terracotta" : "bg-line"}`} />
      ))}
    </div>
  );
}

function Readout({ icon, label, value, unit, scale }: { icon: ReactNode; label: string; value: number; unit?: string; scale?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="flex items-center gap-1.5 whitespace-nowrap text-muted">
        {icon}
        {label}
      </span>
      <span className="font-display text-[2.75rem] leading-none font-bold tabular-nums md:text-5xl">
        {value}
        {unit && <span className="ml-0.5 text-2xl font-semibold text-muted">{unit}</span>}
      </span>
      {scale && <LevelScale value={value} label={label} />}
    </div>
  );
}

function Accessory({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-terracotta">
        {icon}
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm text-muted">{label}</span>
        <span className="text-lg font-semibold">{value}</span>
      </span>
    </div>
  );
}

/** true si el paso trae algún dato de máquina (el tiempo va en el temporizador). */
export function hasMachineSettings(step: StepDto): boolean {
  return [step.speed, step.temperature, step.power, step.jar, step.blade].some((value) => value !== null);
}

/** Panel de mandos del paso: solo muestra lo que la receta indica. */
export function MachineSettings({ step }: { step: StepDto }) {
  if (!hasMachineSettings(step)) {
    return null;
  }
  const hasReadouts = step.speed !== null || step.temperature !== null || step.power !== null;
  const hasAccessories = step.jar !== null || step.blade !== null;
  return (
    <section aria-label="Configuración de la máquina" className="flex flex-col gap-6 rounded-[28px] bg-surface-sunk p-5 md:p-6">
      {hasReadouts && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-x-5 gap-y-5">
          {step.speed !== null && <Readout icon={<IconSpeed size={18} />} label="Velocidad" value={step.speed} scale />}
          {step.temperature !== null && <Readout icon={<IconThermometer size={18} />} label="Temperatura" value={step.temperature} unit="°C" />}
          {step.power !== null && <Readout icon={<IconPower size={18} />} label="Potencia" value={step.power} scale />}
        </div>
      )}
      {hasAccessories && (
        <div className="grid grid-cols-2 gap-x-5 gap-y-4">
          {step.jar !== null && <Accessory icon={<IconJar size={22} />} label="Jarra" value={step.jar} />}
          {step.blade !== null && <Accessory icon={<IconBlade size={22} />} label="Cuchilla" value={step.blade} />}
        </div>
      )}
    </section>
  );
}
