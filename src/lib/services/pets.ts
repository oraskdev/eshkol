import { prisma } from "@/lib/db";
import { addXp, applyAction, decayStats, PET_ACCESSORIES, pickPetType, sanitizePetName, type PetAction } from "@/lib/pet";

/** Every child owns exactly one pet; it starts life as a mystery egg. */
export async function getOrCreatePet(childId: string) {
  const existing = await prisma.pet.findUnique({ where: { childId } });
  if (existing) return existing;
  return prisma.pet.create({ data: { childId, type: pickPetType() } });
}

/** Pet with stats decayed to "now" (not persisted until the next action). */
export async function getPetView(childId: string) {
  const pet = await getOrCreatePet(childId);
  const stats = decayStats(pet, pet.statsUpdatedAt, new Date());
  return { ...pet, ...stats };
}

export async function hatchPet(childId: string, rawName: string) {
  const pet = await getOrCreatePet(childId);
  const name = sanitizePetName(rawName);
  if (!name) return { ok: false as const };
  if (!pet.hatched) await prisma.petEvent.create({ data: { petId: pet.id, type: "hatch" } });
  await prisma.pet.update({ where: { id: pet.id }, data: { hatched: true, name, statsUpdatedAt: new Date() } });
  return { ok: true as const };
}

export async function petAct(childId: string, action: PetAction) {
  const pet = await getOrCreatePet(childId);
  if (!pet.hatched) return null;
  const now = new Date();
  const current = decayStats(pet, pet.statsUpdatedAt, now);
  const { stats, xp } = applyAction(current, action);
  const next = addXp(pet.level, pet.xp, xp);
  await prisma.$transaction([
    prisma.pet.update({ where: { id: pet.id }, data: { ...stats, level: next.level, xp: next.xp, statsUpdatedAt: now } }),
    ...(xp > 0 ? [prisma.petEvent.create({ data: { petId: pet.id, type: action } })] : []),
  ]);
  return { leveledUp: next.leveledUp, gainedXp: xp };
}

export async function buyAccessory(childId: string, key: string): Promise<"ok" | "unknown" | "owned" | "poor"> {
  const item = PET_ACCESSORIES.find((a) => a.key === key);
  if (!item) return "unknown";
  const pet = await getOrCreatePet(childId);
  if (pet.accessories.includes(key)) return "owned";
  // Conditional decrement: coins can never go below zero, even on double-taps.
  const paid = await prisma.childProfile.updateMany({ where: { id: childId, coins: { gte: item.price } }, data: { coins: { decrement: item.price } } });
  if (paid.count !== 1) return "poor";
  await prisma.pet.update({ where: { id: pet.id }, data: { accessories: { push: key }, equipped: { set: [...pet.equipped.filter((e) => e !== key), key] } } });
  return "ok";
}

export async function toggleAccessory(childId: string, key: string) {
  const pet = await getOrCreatePet(childId);
  if (!pet.accessories.includes(key)) return;
  const equipped = pet.equipped.includes(key) ? pet.equipped.filter((e) => e !== key) : [...pet.equipped, key];
  await prisma.pet.update({ where: { id: pet.id }, data: { equipped: { set: equipped } } });
}
