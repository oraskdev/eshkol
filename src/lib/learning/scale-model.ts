const shapes = {
  "cube-edge-doubling": "cube",
  "cylinder-label-lateral-area": "label",
  "ring-area-annulus": "ring",
  "distance-two-points-pythagoras": "distance",
} as const;
export type Shape = typeof shapes[keyof typeof shapes];

export function scaleShape(slug: string): Shape | null {
  return Object.hasOwn(shapes, slug) ? shapes[slug as keyof typeof shapes] : null;
}

export function scaleModel(shape: Shape, k: number) {
  switch (shape) {
    case "cube": {
      const side = 2 * k;
      return {
        dimensions: "אורך מקצוע " + side + " ס״מ",
        measure: "נפח", units: "סמ״ק", value: side ** 3,
        formula: [side, side, side].join(" × "),
        reason: "האורך, הרוחב והגובה משתנים יחד. כדי למצוא את הנפח מכפילים את כל שלוש המידות.",
      };
    }
    case "label": {
      const width = 8 * k, height = 4 * k;
      return {
        dimensions: "היקף הבסיס " + width + " ס״מ, גובה " + height + " ס״מ",
        measure: "שטח התווית", units: "סמ״ר", value: width * height,
        formula: width + " × " + height,
        reason: "פותחים את מעטפת הגליל למלבן. רוחבו שווה להיקף הבסיס. כשמגדילים את הגליל, גם הרוחב וגם הגובה גדלים.",
      };
    }
    case "ring": {
      const outer = 3 * k, inner = 2 * k;
      return {
        dimensions: "רדיוס חיצוני " + outer + " ס״מ, רדיוס פנימי " + inner + " ס״מ",
        measure: "שטח הטבעת", units: "סמ״ר", value: outer ** 2 - inner ** 2,
        formula: "π × (" + outer + "² − " + inner + "²)",
        reason: "מחסרים את שטח העיגול הפנימי מהחיצוני. שני השטחים גדלים באותו יחס, ולכן גם ההפרש גדל באותו יחס.",
      };
    }
    case "distance": {
      const dx = 4 * k, dy = 3 * k;
      return {
        dimensions: "הפרש אופקי " + dx + " ס״מ, הפרש אנכי " + dy + " ס״מ",
        measure: "מרחק ישיר", units: "ס״מ", value: Math.sqrt(dx ** 2 + dy ** 2),
        formula: "√(" + dx + "² + " + dy + "²)",
        reason: "הקו הרציף הוא היתר. לפי משפט פיתגורס מחברים את ריבועי הניצבים ומוציאים שורש. המרחק גדל באותו יחס כמו כל ניצב.",
      };
    }
  }
}
