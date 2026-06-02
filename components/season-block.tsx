"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

type Props = {
  index: number;
  register: UseFormRegister<any>;
  onRemove: (index: number) => void;
  errors: FieldErrors<any>;
  isGoalie: boolean;
};

export function SeasonBlock({ index, register, onRemove, errors, isGoalie }: Props) {
  const seasonErrors = Array.isArray(errors.seasons) ? errors.seasons[index] : undefined;

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h4 className="font-bebas text-xl tracking-wide text-slate-900">Сезон #{index + 1}</h4>
        <Button variant="ghost" size="icon" type="button" onClick={() => onRemove(index)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div>
          <Label>Команда</Label>
          <Input {...register(`seasons.${index}.team`)} />
          {seasonErrors?.team?.message ? <p className="mt-1 text-xs text-red-300">{seasonErrors.team.message}</p> : null}
        </div>
        <div>
          <Label>Сезон</Label>
          <Input placeholder="2023-2024" {...register(`seasons.${index}.season`)} />
          {seasonErrors?.season?.message ? <p className="mt-1 text-xs text-red-500">{String(seasonErrors.season.message)}</p> : null}
        </div>
        <div>
          <Label>Лига</Label>
          <Input {...register(`seasons.${index}.league`)} />
          {seasonErrors?.league?.message ? <p className="mt-1 text-xs text-red-500">{String(seasonErrors.league.message)}</p> : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div><Label>Количество игр</Label><Input maxLength={4} inputMode="numeric" {...register(`seasons.${index}.games`)} /></div>
        {isGoalie ? (
          <>
            <div><Label>Пропущено</Label><Input maxLength={4} inputMode="numeric" {...register(`seasons.${index}.conceded`)} /></div>
            <div><Label>Надёжность</Label><Input placeholder="0,00" {...register(`seasons.${index}.reliability`)} /></div>
            <div><Label>Голы</Label><Input maxLength={4} inputMode="numeric" {...register(`seasons.${index}.goals`)} /></div>
            <div><Label>Передачи</Label><Input maxLength={4} inputMode="numeric" {...register(`seasons.${index}.assists`)} /></div>
            <div><Label>Очки</Label><Input maxLength={4} inputMode="numeric" {...register(`seasons.${index}.points`)} /></div>
          </>
        ) : (
          <>
            <div><Label>Голы</Label><Input maxLength={4} inputMode="numeric" {...register(`seasons.${index}.goals`)} /></div>
            <div><Label>Передачи</Label><Input maxLength={4} inputMode="numeric" {...register(`seasons.${index}.assists`)} /></div>
            <div><Label>Очки</Label><Input maxLength={4} inputMode="numeric" {...register(`seasons.${index}.points`)} /></div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <Label>Место в регулярке</Label>
          <select className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900" {...register(`seasons.${index}.regularPlace`)}>
            <option value="">Выберите место</option>
            <option value="-">-</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>
        </div>
        <div>
          <Label>Место в плей-офф</Label>
          <select className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900" {...register(`seasons.${index}.playoffPlace`)}>
            <option value="">Выберите место</option>
            <option value="-">-</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>
        </div>
      </div>
    </div>
  );
}
