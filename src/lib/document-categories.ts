import type { DocumentCategory } from "@/types/document-record";

export const DOCUMENT_CATEGORIES: Array<{
  id: DocumentCategory;
  title: string;
  icon: string;
}> = [
  { id: "legal_estate", title: "Legal & estate", icon: "📋" },
  { id: "property", title: "Property", icon: "🏠" },
  { id: "insurance", title: "Insurance", icon: "🛡" },
  { id: "financial", title: "Financial", icon: "💰" },
  { id: "medical", title: "Medical", icon: "🏥" },
  { id: "vehicle", title: "Vehicle", icon: "🚗" },
  { id: "access_accounts", title: "Access & accounts", icon: "🔑" },
  { id: "other", title: "Other", icon: "📄" },
];

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> =
  DOCUMENT_CATEGORIES.reduce(
    (acc, category) => {
      acc[category.id] = category.title;
      return acc;
    },
    {} as Record<DocumentCategory, string>
  );
