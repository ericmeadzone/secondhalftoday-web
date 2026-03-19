import type { HomeProjectCategory } from "@/types/home";

export interface TemplateItem {
  name: string;
  category: HomeProjectCategory;
  notes?: string;
}

export interface HomeTemplate {
  id: string;
  label: string;
  description: string;
  items: TemplateItem[];
}

export const HOME_TEMPLATES: HomeTemplate[] = [
  {
    id: "spring-maintenance",
    label: "Spring Home Maintenance",
    description: "AC, gutters, yard prep",
    items: [
      { name: "AC unit tune-up", category: "maintenance", notes: "Schedule before summer" },
      { name: "Clean gutters", category: "maintenance", notes: "After last frost" },
      { name: "Yard cleanup", category: "maintenance", notes: "Lawn, beds, pruning" },
      { name: "Check outdoor faucets", category: "maintenance", notes: "Look for winter damage" },
      { name: "Test sprinkler system", category: "maintenance" },
    ],
  },
  {
    id: "fall-maintenance",
    label: "Fall Home Maintenance",
    description: "Furnace, winter prep",
    items: [
      { name: "Furnace tune-up", category: "maintenance", notes: "Schedule before heating season" },
      { name: "Winterize outdoor faucets", category: "maintenance" },
      { name: "Clean gutters", category: "maintenance", notes: "After leaves fall" },
      { name: "Check weather stripping", category: "maintenance", notes: "Doors and windows" },
      { name: "Chimney sweep", category: "maintenance", notes: "If you use fireplace" },
    ],
  },
  {
    id: "smoke-detector",
    label: "Smoke Detector Check",
    description: "Test and replace batteries",
    items: [
      { name: "Test all smoke detectors", category: "maintenance", notes: "Press test button monthly" },
      { name: "Replace smoke detector batteries", category: "maintenance", notes: "Twice a year" },
      { name: "Check carbon monoxide detectors", category: "maintenance" },
    ],
  },
  {
    id: "hvac-filter",
    label: "HVAC Filter Replacement",
    description: "Filter schedule",
    items: [
      { name: "Replace HVAC filter", category: "maintenance", notes: "Every 1–3 months depending on filter" },
    ],
  },
  {
    id: "gutter-cleaning",
    label: "Gutter Cleaning",
    description: "Keep gutters clear",
    items: [
      { name: "Clean gutters and downspouts", category: "maintenance", notes: "Spring and fall" },
    ],
  },
  {
    id: "safety-upgrades",
    label: "Safety Upgrades",
    description: "Aging-in-place improvements",
    items: [
      { name: "Install grab bars in bathroom", category: "maintenance", notes: "Tub, shower, toilet" },
      { name: "Add night lights", category: "maintenance", notes: "Hallways, bathroom" },
      { name: "Improve lighting", category: "maintenance", notes: "Stairs, entryways" },
      { name: "Remove trip hazards", category: "maintenance", notes: "Rugs, cords, clutter" },
      { name: "Non-slip bath mat", category: "maintenance" },
    ],
  },
];
