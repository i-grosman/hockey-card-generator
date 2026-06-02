"use client";

import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { PlaceValue, Player, PlayerRole, Rarity, Season } from "@/types/player";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SeasonBlock } from "@/components/season-block";
import { ImageCropper } from "@/components/image-cropper";
import type { FieldErrors } from "react-hook-form";

const requiredSelectSchema = z.string().min(1, "Выберите значение.");
const integerWithoutLeadingZero = (label: string, maxDigits: number) =>
  z
    .string()
    .min(1, "Обязательное поле.")
    .regex(/^[1-9]\d*$/, `${label}: целое число без ведущего нуля.`)
    .refine((v) => v.length <= maxDigits, `${label}: максимум ${maxDigits} цифры.`);

const optionalInteger = z.string().regex(/^\d{0,4}$/, "Только целое число до 4 цифр.");
const seasonMaskSchema = z.string().regex(/^\d{4}-\d{4}$/, "Формат: гггг-гггг.");

const seasonSchema = z.object({
  team: z.string().min(1, "Обязательное поле.").max(100, "Максимум 100 символов."),
  season: seasonMaskSchema,
  league: z.string().min(1, "Обязательное поле.").max(10, "Максимум 10 символов."),
  games: integerWithoutLeadingZero("Количество игр", 4),
  goals: optionalInteger,
  assists: optionalInteger,
  points: optionalInteger,
  conceded: optionalInteger,
  reliability: z.string().regex(/^\d{0,3}([.,]\d{0,2})?$/, "Формат: до 3 знаков и 2 после разделителя."),
  regularPlace: requiredSelectSchema,
  playoffPlace: requiredSelectSchema
});

const schema = z.object({
  rarity: requiredSelectSchema,
  firstName: z.string().min(1, "Обязательное поле.").max(50, "Максимум 50 символов."),
  lastName: z.string().min(1, "Обязательное поле.").max(50, "Максимум 50 символов."),
  team: z.string().min(1, "Обязательное поле.").max(100, "Максимум 100 символов."),
  birthDate: z.string().min(1, "Обязательное поле."),
  number: integerWithoutLeadingZero("Игровой номер", 2),
  height: integerWithoutLeadingZero("Рост", 3),
  weight: integerWithoutLeadingZero("Вес", 3),
  hand: requiredSelectSchema,
  role: requiredSelectSchema,
  seasons: z.array(seasonSchema).min(1, "Добавьте хотя бы один сезон."),
  frontPhoto: z.string().min(1, "Загрузите лицевое фото."),
  backPhoto: z.string().min(1, "Загрузите заднее фото.")
});

type FormValues = z.infer<typeof schema>;
const PLACE_VALUES: PlaceValue[] = ["-", "1", "2", "3"];
const isGoalieRole = (role: string): role is "Вратарь" => role === "Вратарь";

const emptySeason: FormValues["seasons"][number] = {
  team: "",
  season: "",
  league: "",
  games: "",
  goals: "",
  assists: "",
  points: "",
  conceded: "",
  reliability: "",
  regularPlace: "",
  playoffPlace: ""
};

const toNumberOrUndefined = (value: string) => (value === "" ? undefined : Number(value));
const toPlaceValue = (value: string): PlaceValue => (PLACE_VALUES.includes(value as PlaceValue) ? (value as PlaceValue) : "-");

function toPlayer(values: FormValues): Player {
  const role = values.role as PlayerRole;
  const seasons: Season[] = values.seasons.map((season) => {
    const base: Season = {
      team: season.team,
      season: season.season,
      league: season.league,
      games: Number(season.games),
      regularPlace: toPlaceValue(season.regularPlace),
      playoffPlace: toPlaceValue(season.playoffPlace)
    };

    if (isGoalieRole(role)) {
      return {
        ...base,
        conceded: Number(season.conceded || "0"),
        reliability: Number((season.reliability || "0").replace(",", ".")),
        goals: toNumberOrUndefined(season.goals),
        assists: toNumberOrUndefined(season.assists),
        points: toNumberOrUndefined(season.points)
      };
    }

    return {
      ...base,
      goals: Number(season.goals || "0"),
      assists: Number(season.assists || "0"),
      points: Number(season.points || "0")
    };
  });

  return {
    rarity: values.rarity as Rarity,
    firstName: values.firstName,
    lastName: values.lastName,
    team: values.team,
    birthDate: values.birthDate,
    number: Number(values.number),
    height: Number(values.height),
    weight: Number(values.weight),
    hand: values.hand as Player["hand"],
    role,
    seasons,
    frontPhoto: values.frontPhoto,
    backPhoto: values.backPhoto
  };
}

function toPlayerPreview(values: FormValues): Player {
  const role = (values.role || "Центральный нападающий") as PlayerRole;
  return {
    rarity: (values.rarity || "Золото") as Rarity,
    firstName: values.firstName || "Имя",
    lastName: values.lastName || "Фамилия",
    team: values.team || "Команда",
    birthDate: values.birthDate || "1990-01-01",
    number: Number(values.number || "99"),
    height: Number(values.height || "190"),
    weight: Number(values.weight || "90"),
    hand: (values.hand || "Левый хват") as Player["hand"],
    role,
    seasons: values.seasons.map((season) => ({
      team: season.team || "Команда",
      season: season.season || "2024-2025",
      league: season.league || "Лига",
      games: Number(season.games || "0"),
      goals: toNumberOrUndefined(season.goals),
      assists: toNumberOrUndefined(season.assists),
      points: toNumberOrUndefined(season.points),
      conceded: toNumberOrUndefined(season.conceded),
      reliability: season.reliability ? Number(season.reliability.replace(",", ".")) : undefined,
      regularPlace: toPlaceValue(season.regularPlace),
      playoffPlace: toPlaceValue(season.playoffPlace)
    })),
    frontPhoto: values.frontPhoto || "",
    backPhoto: values.backPhoto || ""
  };
}

type Props = {
  initialValue: Player;
  onChange: (player: Player) => void;
};

export function PlayerForm({ initialValue, onChange }: Props) {
  const [cropTarget, setCropTarget] = useState<"frontPhoto" | "backPhoto" | null>(null);
  const [tempImage, setTempImage] = useState<string | null>(null);

  const { register, control, watch, setValue, handleSubmit, trigger, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      rarity: initialValue.rarity,
      firstName: initialValue.firstName,
      lastName: initialValue.lastName,
      team: initialValue.team,
      birthDate: initialValue.birthDate,
      number: String(initialValue.number),
      height: String(initialValue.height),
      weight: String(initialValue.weight),
      hand: initialValue.hand,
      role: initialValue.role,
      seasons: initialValue.seasons.map((season) => ({
        team: season.team,
        season: season.season,
        league: season.league,
        games: String(season.games),
        goals: season.goals === undefined ? "" : String(season.goals),
        assists: season.assists === undefined ? "" : String(season.assists),
        points: season.points === undefined ? "" : String(season.points),
        conceded: season.conceded === undefined ? "" : String(season.conceded),
        reliability: season.reliability === undefined ? "" : String(season.reliability),
        regularPlace: season.regularPlace,
        playoffPlace: season.playoffPlace
      })),
      frontPhoto: initialValue.frontPhoto,
      backPhoto: initialValue.backPhoto
    },
    mode: "onChange"
  });
  const { fields, append, remove } = useFieldArray({ control, name: "seasons" });

  const watched = watch();
  const roleValue = watch("role");
  useEffect(() => onChange(toPlayerPreview(watched)), [watched, onChange]);
  const frontPhoto = watch("frontPhoto");
  const backPhoto = watch("backPhoto");

  const uploadPhoto = async (file: File, target: "frontPhoto" | "backPhoto") => {
    const reader = new FileReader();
    reader.onload = () => {
      setTempImage(String(reader.result));
      setCropTarget(target);
    };
    reader.readAsDataURL(file);
  };

  const frontDrop = useDropzone({
    accept: { "image/png": [], "image/jpeg": [], "image/jpg": [] },
    maxFiles: 1,
    onDrop: (files) => files[0] && uploadPhoto(files[0], "frontPhoto"),
    onDropRejected: () => toast.error("Лицевое фото: только png/jpg/jpeg.")
  });
  const backDrop = useDropzone({
    accept: { "image/png": [], "image/jpeg": [], "image/jpg": [] },
    maxFiles: 1,
    onDrop: (files) => files[0] && uploadPhoto(files[0], "backPhoto"),
    onDropRejected: () => toast.error("Заднее фото: только png/jpg/jpeg.")
  });

  const onSubmit = (values: FormValues) => {
    onChange(toPlayer(values));
    toast.success("Форма валидна. Карточка готова к скачиванию.");
  };

  const fieldError = (value: unknown) =>
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as { message?: unknown }).message === "string"
      ? (value as { message: string }).message
      : null;

  return (
    <>
      <Card>
        <CardHeader><CardTitle className="font-bebas text-2xl tracking-wide">Основная информация</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <Label>Редкость</Label>
                <select className="flex h-10 w-full rounded-md border border-[#d0a53b]/50 bg-[#0f1116] px-3 text-sm text-[#e6d39b]" {...register("rarity")}>
                  <option value="">Выберите редкость</option>
                  <option value="Золото">Золото</option>
                  <option value="Серебро">Серебро</option>
                  <option value="Бронза">Бронза</option>
                </select>
                {fieldError(errors.rarity) ? <p className="mt-1 text-xs text-red-500">{errors.rarity?.message}</p> : null}
              </div>
              <div><Label>Команда</Label><Input maxLength={100} {...register("team")} />{fieldError(errors.team) ? <p className="mt-1 text-xs text-red-500">{errors.team?.message}</p> : null}</div>
              <div><Label>Игровой номер</Label><Input maxLength={2} inputMode="numeric" {...register("number")} />{fieldError(errors.number) ? <p className="mt-1 text-xs text-red-500">{errors.number?.message}</p> : null}</div>
              <div><Label>Имя</Label><Input maxLength={50} {...register("firstName")} />{fieldError(errors.firstName) ? <p className="mt-1 text-xs text-red-500">{errors.firstName?.message}</p> : null}</div>
              <div><Label>Фамилия</Label><Input maxLength={50} {...register("lastName")} />{fieldError(errors.lastName) ? <p className="mt-1 text-xs text-red-500">{errors.lastName?.message}</p> : null}</div>
              <div><Label>Дата рождения</Label><Input type="date" {...register("birthDate")} />{fieldError(errors.birthDate) ? <p className="mt-1 text-xs text-red-500">{errors.birthDate?.message}</p> : null}</div>
              <div><Label>Рост (см)</Label><Input maxLength={3} inputMode="numeric" {...register("height")} />{fieldError(errors.height) ? <p className="mt-1 text-xs text-red-500">{errors.height?.message}</p> : null}</div>
              <div><Label>Вес (кг)</Label><Input maxLength={3} inputMode="numeric" {...register("weight")} />{fieldError(errors.weight) ? <p className="mt-1 text-xs text-red-500">{errors.weight?.message}</p> : null}</div>
              <div>
                <Label>Хват</Label>
                <select className="flex h-10 w-full rounded-md border border-[#d0a53b]/50 bg-[#0f1116] px-3 text-sm text-[#e6d39b]" {...register("hand")}>
                  <option value="">Выберите хват</option>
                  <option value="Левый хват">Левый хват</option>
                  <option value="Правый хват">Правый хват</option>
                </select>
                {fieldError(errors.hand) ? <p className="mt-1 text-xs text-red-500">{errors.hand?.message}</p> : null}
              </div>
              <div>
                <Label>Амплуа</Label>
                <select className="flex h-10 w-full rounded-md border border-[#d0a53b]/50 bg-[#0f1116] px-3 text-sm text-[#e6d39b]" {...register("role")}>
                  <option value="">Выберите амплуа</option>
                  <option value="Левый нападающий">Левый нападающий</option>
                  <option value="Центральный нападающий">Центральный нападающий</option>
                  <option value="Правый нападающий">Правый нападающий</option>
                  <option value="Левый защитник">Левый защитник</option>
                  <option value="Правый защитник">Правый защитник</option>
                  <option value="Вратарь">Вратарь</option>
                </select>
                {fieldError(errors.role) ? <p className="mt-1 text-xs text-red-500">{errors.role?.message}</p> : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div {...frontDrop.getRootProps()} className="rounded-md border border-dashed border-[#d0a53b]/40 bg-[#0f1116] p-4">
                <input {...frontDrop.getInputProps()} />
                <p className="text-sm font-semibold text-[#f0d07b]">Лицевое фото</p>
                <p className="mt-1 text-xs text-zinc-400">Нажмите или перетащите фото сюда (PNG/JPG до 10 МБ).</p>
                {frontPhoto ? <img src={frontPhoto} alt="Front preview" className="mt-3 h-20 w-20 rounded-md border border-white/20 object-cover" /> : null}
                {fieldError(errors.frontPhoto) ? <p className="mt-1 text-xs text-red-500">{errors.frontPhoto?.message}</p> : null}
              </div>
              <div {...backDrop.getRootProps()} className="rounded-md border border-dashed border-[#d0a53b]/40 bg-[#0f1116] p-4">
                <input {...backDrop.getInputProps()} />
                <p className="text-sm font-semibold text-[#f0d07b]">Заднее фото</p>
                <p className="mt-1 text-xs text-zinc-400">Нажмите или перетащите фото сюда (PNG/JPG до 10 МБ).</p>
                {backPhoto ? <img src={backPhoto} alt="Back preview" className="mt-3 h-20 w-20 rounded-md border border-white/20 object-cover" /> : null}
                {fieldError(errors.backPhoto) ? <p className="mt-1 text-xs text-red-500">{errors.backPhoto?.message}</p> : null}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bebas text-2xl tracking-wide text-[#f0d07b]">Статистика по сезонам</h3>
                <Button type="button" variant="outline" onClick={() => append(emptySeason)}>
                  Добавить сезон
                </Button>
              </div>
              {fields.length ? fields.map((field, index) => (
                <SeasonBlock
                  key={field.id}
                  index={index}
                  register={register}
                  onRemove={remove}
                  errors={errors as FieldErrors<FormValues>}
                  isGoalie={isGoalieRole(roleValue)}
                />
              )) : <div className="rounded-md border border-dashed border-[#d0a53b]/40 p-3 text-sm text-zinc-400">Добавьте хотя бы один сезон.</div>}
              <div className="flex justify-center">
                <Button type="button" onClick={() => append(emptySeason)}>
                  Добавить ещё сезон
                </Button>
              </div>
            </div>

            {!!Object.keys(errors).length && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">Проверьте поля формы, есть ошибки валидации.</div>
            )}
            <Button type="submit">Проверить валидность</Button>
          </form>
        </CardContent>
      </Card>

      <ImageCropper
        open={!!cropTarget}
        image={tempImage}
        target={cropTarget}
        onClose={() => setCropTarget(null)}
        onSave={(cropped) => {
          if (cropTarget) {
            setValue(cropTarget, cropped, { shouldDirty: true, shouldValidate: true });
            void trigger(cropTarget);
          }
          toast.success("Фото обрезано и добавлено в карточку.");
        }}
      />
    </>
  );
}
