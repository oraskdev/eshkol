import { getWorldContext } from "@/lib/classroom";
import { getPetView } from "@/lib/services/pets";
import { PET_TYPES } from "@/lib/pet";
import { PetPanel } from "./PetPanel";

export const metadata = { title: "חיית המחמד שלי" };

export default async function PetPage() {
  const { child, preview } = await getWorldContext();
  const pet = await getPetView(child.id);
  const def = PET_TYPES.find((t) => t.key === pet.type) ?? PET_TYPES[0];
  return (
    <PetPanel
      preview={preview}
      coins={child.coins}
      pet={{
        type: pet.type, typeNameHe: def.nameHe, name: pet.name, hatched: pet.hatched, level: pet.level, xp: pet.xp,
        hunger: pet.hunger, happiness: pet.happiness, energy: pet.energy, cleanliness: pet.cleanliness,
        accessories: pet.accessories, equipped: pet.equipped,
      }}
    />
  );
}
