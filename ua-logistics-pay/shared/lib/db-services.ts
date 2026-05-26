import { prisma } from "@/shared/lib/prisma";
import { services as fallbackServices, type LogisticsService } from "@/shared/lib/catalog";

export async function getCatalogServices(): Promise<LogisticsService[]> {
  if (!process.env.DATABASE_URL) return fallbackServices;
  try {
    const rows: any[] = await prisma.logisticsService.findMany({ orderBy: { createdAt: "asc" } });
    if (rows.length === 0) return fallbackServices;
    return rows.map((row: any) => ({
      id: row.id,
      titleUa: row.titleUa,
      titleEn: row.titleEn,
      category: row.category as LogisticsService["category"],
      descriptionUa: row.descriptionUa,
      descriptionEn: row.descriptionEn,
      price: row.priceUah,
      etaUa: row.etaUa,
      weightClass: row.weightClass as LogisticsService["weightClass"],
      speed: row.speed as LogisticsService["speed"],
      options: row.options,
      badges: row.badges,
      icon: row.icon,
      accent: row.accent,
    }));
  } catch {
    return fallbackServices;
  }
}
