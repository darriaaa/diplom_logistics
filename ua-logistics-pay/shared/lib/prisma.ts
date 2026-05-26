type PrismaLike = any;

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaLike | undefined;
}

function createPrismaClient(): PrismaLike {
  if (global.prisma) return global.prisma;
  // Lazy require prevents build-time crashes before `prisma generate` has been executed.
  // Runtime requests still use the real Prisma Client.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { PrismaClient } = require("@prisma/client");
  global.prisma = new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"] });
  return global.prisma;
}

export const prisma: PrismaLike = new Proxy({}, {
  get(_target, prop) {
    const client = createPrismaClient();
    const value = client[prop as keyof typeof client];
    return typeof value === "function" ? value.bind(client) : value;
  },
});
